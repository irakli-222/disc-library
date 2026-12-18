'use server'

import config from '@payload-config'
import { getPayload } from 'payload'

import {
  type Action,
  applyAction,
  cleanName,
  CONDITIONS,
  type Disc,
  isAllowed,
  normName,
  PLATFORMS,
  TYPES,
} from './rules'

export type Result = { ok: true; discs: Disc[] } | { ok: false; error: string; discs?: Disc[] }

export type DiscInput = {
  title: string
  platform: string
  condition: string
  type: string
  wants?: string
  note?: string
}

const payloadClient = () => getPayload({ config })

const clip = (s: unknown, max: number) => (typeof s === 'string' ? s.trim().slice(0, max) : '')

type Row = {
  id: number
  title: string
  platform: string
  owner: string
  type: string
  condition: string
  wants?: string | null
  note?: string | null
  status: string
  holder?: string | null
  since?: string | null
  queue?: unknown
  createdAt: string
}

const toDisc = (d: Row): Disc => ({
  id: d.id,
  title: d.title,
  platform: d.platform as Disc['platform'],
  owner: d.owner,
  type: d.type as Disc['type'],
  condition: d.condition as Disc['condition'],
  wants: d.wants || null,
  note: d.note || null,
  status: d.status as Disc['status'],
  holder: d.holder || null,
  since: d.since ? d.since.slice(0, 10) : null,
  queue: Array.isArray(d.queue) ? d.queue.filter((n): n is string => typeof n === 'string') : [],
  createdAt: d.createdAt,
})

/** Everything on the shelf (an office library is small: no paging) */
export async function listDiscs(): Promise<Disc[]> {
  const payload = await payloadClient()
  const res = await payload.find({
    collection: 'discs',
    depth: 0,
    pagination: false,
    sort: '-createdAt',
  })
  return (res.docs as Row[]).map(toDisc)
}

const fail = async (error: string): Promise<Result> => ({
  ok: false,
  error,
  discs: await listDiscs().catch(() => undefined),
})

const run = async (fn: () => Promise<unknown>): Promise<Result> => {
  try {
    await fn()
    return { ok: true, discs: await listDiscs() }
  } catch (err) {
    console.error('[discs]', err instanceof Error ? err.message : err)
    return fail('server')
  }
}

/**
 * One change at a time (single app instance), so two people clicking "borrow" in the
 * same moment can't both pass the check and overwrite each other.
 */
let tail: Promise<unknown> = Promise.resolve()
const oneAtATime = <T>(fn: () => Promise<T>): Promise<T> => {
  const next = tail.then(fn)
  tail = next.catch(() => undefined)
  return next
}

const findDisc = async (id: number) => {
  const payload = await payloadClient()
  const doc = await payload.findByID({ collection: 'discs', id, depth: 0, disableErrors: true })
  return doc ? toDisc(doc as Row) : null
}

function validInput(input: DiscInput) {
  const title = clip(input.title, 120)
  const platform = PLATFORMS.find((p) => p === input.platform)
  const condition = CONDITIONS.find((c) => c === input.condition)
  const type = TYPES.find((t) => t === input.type)
  if (!title || !platform || !condition || !type) return null
  return {
    title,
    platform,
    condition,
    type,
    wants: type === 'swap' ? clip(input.wants, 200) || null : null,
    note: clip(input.note, 500) || null,
  }
}

/** Add a disc (id omitted) or edit one of my own */
export async function saveDisc(me: string, input: DiscInput, id?: number): Promise<Result> {
  return oneAtATime(() => doSave(me, input, id))
}

async function doSave(me: string, input: DiscInput, id?: number): Promise<Result> {
  if (!normName(me)) return fail('name')
  const data = validInput(input)
  if (!data) return fail('invalid')

  if (id === undefined) {
    return run(async () => {
      const payload = await payloadClient()
      await payload.create({
        collection: 'discs',
        overrideAccess: true,
        data: { ...data, owner: cleanName(me), status: 'available', queue: [] },
      })
    })
  }

  const disc = await findDisc(id)
  if (!disc) return fail('missing')
  if (!isAllowed(disc, me, { kind: 'edit' })) return fail('forbidden')
  // changing lend <-> give/swap while someone has it would leave it in a weird state
  if (disc.status === 'out' && data.type !== disc.type) return fail('on-loan')
  return run(async () => {
    const payload = await payloadClient()
    await payload.update({ collection: 'discs', id, overrideAccess: true, data })
  })
}

/** Borrow, return, waitlist, give… — whatever allowedActions() offers me */
export async function act(me: string, id: number, action: Action): Promise<Result> {
  return oneAtATime(() => doAct(me, id, action))
}

async function doAct(me: string, id: number, action: Action): Promise<Result> {
  if (!normName(me)) return fail('name')
  const disc = await findDisc(id)
  if (!disc) return fail('missing')
  // the page may be up to 30 s stale: re-check against the current state
  if (!isAllowed(disc, me, action)) return fail('stale')

  if (action.kind === 'delete') {
    return run(async () => {
      const payload = await payloadClient()
      await payload.delete({ collection: 'discs', id, overrideAccess: true })
    })
  }
  if (action.kind === 'edit') return fail('invalid')

  return run(async () => {
    const payload = await payloadClient()
    await payload.update({
      collection: 'discs',
      id,
      overrideAccess: true,
      data: applyAction(disc, me, action),
    })
  })
}
