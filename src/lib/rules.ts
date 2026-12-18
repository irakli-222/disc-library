/**
 * Disc rules shared by the page (which buttons to show) and the server actions
 * (what is allowed). Pure functions only — no database, no React.
 */

export const PLATFORMS = ['ps5', 'ps4', 'xbox-series', 'xbox-one'] as const
export const TYPES = ['lend', 'give', 'swap'] as const
export const CONDITIONS = ['like-new', 'good', 'scratched'] as const
export const STATUSES = ['available', 'out', 'gone'] as const

export type Platform = (typeof PLATFORMS)[number]
export type DiscType = (typeof TYPES)[number]
export type Condition = (typeof CONDITIONS)[number]
export type Status = (typeof STATUSES)[number]

/** What the page receives for each disc (plain JSON, safe to pass to the client) */
export type Disc = {
  id: number
  title: string
  platform: Platform
  owner: string
  type: DiscType
  condition: Condition
  wants: string | null
  note: string | null
  status: Status
  holder: string | null
  /** YYYY-MM-DD */
  since: string | null
  queue: string[]
  createdAt: string
}

export type Action =
  | { kind: 'borrow' }
  | { kind: 'return' } // holder brings it back
  | { kind: 'back' } // owner confirms it is back
  | { kind: 'join' } // join waitlist / "I want it"
  | { kind: 'leave' }
  | { kind: 'give'; to: string }
  | { kind: 'edit' }
  | { kind: 'delete' }

/** Names are typed by hand, so compare them loosely: "  Nino  Beridze" == "nino beridze" */
export const normName = (s: string | null | undefined) =>
  (s ?? '').trim().replace(/\s+/g, ' ').toLocaleLowerCase('ka')

export const sameName = (a: string | null | undefined, b: string | null | undefined) =>
  normName(a) !== '' && normName(a) === normName(b)

export const cleanName = (s: string) => s.trim().replace(/\s+/g, ' ').slice(0, 60)

export const inQueue = (disc: Disc, me: string) => disc.queue.some((n) => sameName(n, me))

export const isPlayStation = (p: Platform) => p === 'ps5' || p === 'ps4'

/** Every action the person called `me` may take on `disc`, in display order */
export function allowedActions(disc: Disc, me: string): Action[] {
  if (!normName(me)) return []
  const isOwner = sameName(disc.owner, me)
  const isHolder = sameName(disc.holder, me)
  const queued = inQueue(disc, me)
  const out: Action[] = []

  if (disc.status === 'gone') return isOwner ? [{ kind: 'delete' }] : []

  if (disc.type === 'lend') {
    if (disc.status === 'available' && !isOwner) {
      const first = disc.queue[0]
      if (!first || sameName(first, me)) out.push({ kind: 'borrow' })
      else out.push(queued ? { kind: 'leave' } : { kind: 'join' })
    }
    if (disc.status === 'out') {
      if (isHolder) out.push({ kind: 'return' })
      if (isOwner) out.push({ kind: 'back' })
      if (!isOwner && !isHolder) out.push(queued ? { kind: 'leave' } : { kind: 'join' })
    }
  } else if (disc.status === 'available') {
    // give / swap
    if (isOwner) for (const to of disc.queue) out.push({ kind: 'give', to })
    else out.push(queued ? { kind: 'leave' } : { kind: 'join' })
  }

  if (isOwner) out.push({ kind: 'edit' }, { kind: 'delete' })
  return out
}

export const isAllowed = (disc: Disc, me: string, action: Action) =>
  allowedActions(disc, me).some(
    (a) => a.kind === action.kind && (a.kind !== 'give' || sameName(a.to, (action as { to: string }).to)),
  )

/** Today as YYYY-MM-DD in the office's time zone */
export const today = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tbilisi' }).format(now)

/** Changes a state-changing action makes to a disc (edit/delete are handled separately) */
export function applyAction(
  disc: Disc,
  me: string,
  action: Action,
  now = new Date(),
): Pick<Disc, 'status' | 'holder' | 'since' | 'queue'> {
  const without = (name: string) => disc.queue.filter((n) => !sameName(n, name))
  const base = { status: disc.status, holder: disc.holder, since: disc.since, queue: disc.queue }
  switch (action.kind) {
    case 'borrow':
      return { status: 'out', holder: cleanName(me), since: today(now), queue: without(me) }
    case 'return':
    case 'back':
      return { ...base, status: 'available', holder: null, since: null }
    case 'join':
      return { ...base, queue: [...disc.queue, cleanName(me)] }
    case 'leave':
      return { ...base, queue: without(me) }
    case 'give': {
      const to = disc.queue.find((n) => sameName(n, action.to)) ?? cleanName(action.to)
      return { status: 'gone', holder: to, since: today(now), queue: [] }
    }
    default:
      return base
  }
}

/** Whole days between `since` (YYYY-MM-DD) and today */
export function daysSince(since: string | null, now = new Date()): number {
  if (!since) return 0
  const a = Date.parse(since + 'T00:00:00Z')
  const b = Date.parse(today(now) + 'T00:00:00Z')
  return Math.max(0, Math.round((b - a) / 86_400_000))
}

export const OVERDUE_DAYS = 21
