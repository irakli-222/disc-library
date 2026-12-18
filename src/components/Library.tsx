'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { act, listDiscs, type Result, saveDisc } from '@/lib/actions'
import { ka } from '@/lib/ka'
import { type Action, cleanName, type Disc, isPlayStation } from '@/lib/rules'
import { DiscCard } from './DiscCard'
import { DiscForm } from './DiscForm'
import { NameModal } from './NameModal'

const NAME_KEY = 'disc-library:name'
const POLL_MS = 30_000

type Filter = keyof typeof ka.filters

const matches: Record<Filter, (d: Disc) => boolean> = {
  all: () => true,
  shelf: (d) => d.status === 'available',
  lend: (d) => d.type === 'lend' && d.status !== 'gone',
  give: (d) => d.type === 'give' && d.status !== 'gone',
  swap: (d) => d.type === 'swap' && d.status !== 'gone',
  loan: (d) => d.status === 'out',
  ps: (d) => isPlayStation(d.platform),
  xbox: (d) => !isPlayStation(d.platform),
}

const readName = () => {
  try {
    return localStorage.getItem(NAME_KEY) ?? ''
  } catch {
    return ''
  }
}

export function Library({ initial }: { initial: Disc[] }) {
  const [discs, setDiscs] = useState(initial)
  const [me, setMe] = useState('')
  const [askName, setAskName] = useState(false)
  const [form, setForm] = useState<{ disc?: Disc } | null>(null)
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  /** Bumped by every change, so a slower poll can't overwrite newer data */
  const version = useRef(0)

  useEffect(() => {
    // localStorage exists only in the browser, so the name is read after hydration
    const saved = readName()
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMe(saved)
    setAskName(!saved)
  }, [])

  useEffect(() => {
    const refresh = async () => {
      if (document.hidden) return
      const started = version.current
      try {
        const fresh = await listDiscs()
        if (version.current === started) setDiscs(fresh)
      } catch {
        // offline or server restarting: the next poll will catch up
      }
    }
    const timer = setInterval(refresh, POLL_MS)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  useEffect(() => {
    if (!error) return
    const timer = setTimeout(() => setError(''), 5000)
    return () => clearTimeout(timer)
  }, [error])

  const submit = useCallback(async (call: () => Promise<Result>) => {
    setBusy(true)
    setError('')
    version.current++
    try {
      const res = await call()
      if (res.discs) setDiscs(res.discs)
      if (!res.ok) setError(ka.errors[res.error] ?? ka.errors.server)
      return res.ok
    } catch {
      setError(ka.errors.server)
      return false
    } finally {
      version.current++
      setBusy(false)
    }
  }, [])

  const saveName = (name: string) => {
    const clean = cleanName(name)
    try {
      localStorage.setItem(NAME_KEY, clean)
    } catch {
      // private mode: the name lasts until the tab is closed
    }
    setMe(clean)
    setAskName(false)
  }

  const onAction = (disc: Disc, action: Action) => {
    if (action.kind === 'edit') setForm({ disc })
    else void submit(() => act(me, disc.id, action))
  }

  const counters = useMemo(() => {
    const live = discs.filter((d) => d.status !== 'gone')
    return [
      [ka.counters.total, live.length],
      [ka.counters.shelf, live.filter(matches.shelf).length],
      [ka.counters.loan, live.filter(matches.loan).length],
      [ka.counters.give, live.filter(matches.give).length],
    ] as const
  }, [discs])

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return discs
      .filter(matches[filter])
      .filter((d) => !q || d.title.toLowerCase().includes(q) || d.owner.toLowerCase().includes(q))
      .sort((a, b) => Number(a.status === 'gone') - Number(b.status === 'gone'))
  }, [discs, filter, query])

  return (
    <>
      <header className="bg-brand text-white">
        <div className="mx-auto max-w-6xl px-4 pt-4 pb-8 sm:px-6">
          <div className="flex min-h-9 flex-wrap items-center justify-end gap-x-3 gap-y-1 text-sm">
            {me && (
              <>
                <span className="break-words">
                  {ka.hello} <b>{me}</b>
                </span>
                <button
                  className="rounded-lg bg-white/15 px-3 py-1.5 font-semibold hover:bg-white/25"
                  onClick={() => setAskName(true)}
                >
                  {ka.changeName}
                </button>
              </>
            )}
          </div>
          <div className="mt-4 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-2xl font-extrabold text-balance sm:text-4xl">{ka.title}</h1>
              <p className="mt-2 max-w-2xl text-white/90">{ka.subtitle}</p>
            </div>
            <button
              className="btn-coral shrink-0 px-5 py-3 text-base"
              onClick={() => (me ? setForm({}) : setAskName(true))}
            >
              + {ka.addDisc}
            </button>
          </div>
          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {counters.map(([label, n]) => (
              <div key={label} className="flex flex-col-reverse rounded-2xl bg-white/12 px-4 py-3">
                <dt className="text-sm text-white/90">{label}</dt>
                <dd className="text-2xl font-extrabold">{n}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <input
          type="search"
          className="field"
          placeholder={ka.search}
          aria-label={ka.search}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {(Object.keys(ka.filters) as Filter[]).map((f) => (
            <button
              key={f}
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={`rounded-full border px-3.5 py-1.5 text-sm font-semibold transition ${
                filter === f
                  ? 'border-brand bg-brand text-white'
                  : 'border-line bg-white hover:border-brand/40 hover:bg-brand/5'
              }`}
            >
              {ka.filters[f]}
            </button>
          ))}
        </div>

        {shown.length ? (
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((d) => (
              <DiscCard key={d.id} disc={d} me={me} busy={busy} onAction={onAction} />
            ))}
          </ul>
        ) : (
          <p className="py-20 text-center text-muted">{discs.length ? ka.empty : ka.emptyAll}</p>
        )}
      </main>

      {form && (
        <DiscForm
          disc={form.disc}
          busy={busy}
          error={error}
          onClose={() => setForm(null)}
          onSave={async (input) => {
            if (await submit(() => saveDisc(me, input, form.disc?.id))) setForm(null)
          }}
        />
      )}
      {askName && (
        <NameModal name={me} onSave={saveName} onClose={me ? () => setAskName(false) : undefined} />
      )}
      {error && !form && (
        <p
          role="alert"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-md rounded-xl bg-ink px-4 py-3 text-center text-sm font-semibold text-white shadow-lg"
        >
          {error}
        </p>
      )}
    </>
  )
}
