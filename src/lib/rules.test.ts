import { describe, expect, it } from 'vitest'

import { allowedActions, applyAction, daysSince, type Disc, isAllowed } from './rules'

const disc = (over: Partial<Disc> = {}): Disc => ({
  id: 1,
  title: 'Elden Ring',
  platform: 'ps5',
  owner: 'Nino',
  type: 'lend',
  condition: 'good',
  wants: null,
  note: null,
  status: 'available',
  holder: null,
  since: null,
  queue: [],
  createdAt: '2026-12-01T00:00:00Z',
  ...over,
})

const kinds = (d: Disc, me: string) => allowedActions(d, me).map((a) => a.kind)

describe('lend discs', () => {
  it('anyone but the owner can borrow an available disc', () => {
    expect(kinds(disc(), 'Giorgi')).toEqual(['borrow'])
    expect(kinds(disc(), 'nino ')).toEqual(['edit', 'delete'])
  })

  it('only the first person in the queue can borrow', () => {
    const d = disc({ queue: ['Ana', 'Luka'] })
    expect(kinds(d, 'ana')).toEqual(['borrow'])
    expect(kinds(d, 'Luka')).toEqual(['leave'])
    expect(kinds(d, 'Giorgi')).toEqual(['join'])
    expect(isAllowed(d, 'Giorgi', { kind: 'borrow' })).toBe(false)
  })

  it('borrowing sets holder/since and removes me from the queue', () => {
    const d = disc({ queue: ['Ana', 'Luka'] })
    const r = applyAction(d, 'Ana', { kind: 'borrow' }, new Date('2026-12-18T10:00:00Z'))
    expect(r).toEqual({ status: 'out', holder: 'Ana', since: '2026-12-18', queue: ['Luka'] })
  })

  it('on loan: holder returns, owner confirms, others queue', () => {
    const d = disc({ status: 'out', holder: 'Ana', since: '2026-12-01' })
    expect(kinds(d, 'Ana')).toEqual(['return'])
    expect(kinds(d, 'Nino')).toEqual(['back', 'edit', 'delete'])
    expect(kinds(d, 'Luka')).toEqual(['join'])
    expect(applyAction(d, 'Ana', { kind: 'return' })).toMatchObject({
      status: 'available',
      holder: null,
      since: null,
    })
  })
})

describe('give / swap discs', () => {
  it('others want it; owner gives to someone in the queue', () => {
    const d = disc({ type: 'swap', queue: ['Ana', 'Luka'] })
    expect(kinds(d, 'Giorgi')).toEqual(['join'])
    expect(kinds(d, 'Luka')).toEqual(['leave'])
    expect(allowedActions(d, 'Nino')).toEqual([
      { kind: 'give', to: 'Ana' },
      { kind: 'give', to: 'Luka' },
      { kind: 'edit' },
      { kind: 'delete' },
    ])
    expect(isAllowed(d, 'Nino', { kind: 'give', to: 'luka' })).toBe(true)
    expect(isAllowed(d, 'Nino', { kind: 'give', to: 'Giorgi' })).toBe(false)
    expect(applyAction(d, 'Nino', { kind: 'give', to: 'luka' })).toMatchObject({
      status: 'gone',
      holder: 'Luka',
      queue: [],
    })
  })

  it('a gone disc only lets the owner delete it', () => {
    const d = disc({ type: 'give', status: 'gone', holder: 'Ana' })
    expect(kinds(d, 'Ana')).toEqual([])
    expect(kinds(d, 'Nino')).toEqual(['delete'])
  })
})

it('no name, no actions', () => {
  expect(kinds(disc(), '  ')).toEqual([])
})

it('counts days on loan', () => {
  expect(daysSince('2026-11-27', new Date('2026-12-18T10:00:00Z'))).toBe(21)
  expect(daysSince(null)).toBe(0)
})
