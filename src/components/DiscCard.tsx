'use client'

import { useState } from 'react'

import { ka } from '@/lib/ka'
import { type Action, allowedActions, daysSince, type Disc, OVERDUE_DAYS } from '@/lib/rules'

/** Same title -> same colours, always dark enough for white text */
function cover(title: string) {
  let hash = 0
  for (const ch of title.trim().toLowerCase()) hash = (hash * 31 + ch.codePointAt(0)!) >>> 0
  // mix the bits, otherwise titles with the same ending get nearly the same hue
  hash = Math.imul(hash ^ (hash >>> 16), 0x45d9f3b)
  hash = Math.imul(hash ^ (hash >>> 16), 0x45d9f3b)
  const hue = ((hash ^ (hash >>> 16)) >>> 0) % 360
  return `linear-gradient(135deg, hsl(${hue} 65% 38%), hsl(${(hue + 50) % 360} 70% 24%))`
}

const TYPE_STYLE: Record<Disc['type'], string> = {
  lend: 'bg-brand/10 text-brand-dark',
  give: 'bg-emerald-100 text-emerald-800',
  swap: 'bg-amber-100 text-amber-900',
}

function actionLabel(action: Action, disc: Disc) {
  const a = ka.actions
  switch (action.kind) {
    case 'give':
      return a.give(action.to)
    case 'join':
      return disc.type === 'lend' ? a.join : a.want
    case 'leave':
      return disc.type === 'lend' ? a.leave : a.unwant
    default:
      return a[action.kind]
  }
}

const actionStyle = (kind: Action['kind']) =>
  kind === 'edit' || kind === 'leave'
    ? 'btn-ghost'
    : kind === 'delete'
      ? 'btn-danger'
      : kind === 'join'
        ? 'btn-blue'
        : 'btn-coral'

function StatusLine({ disc }: { disc: Disc }) {
  const s = ka.status
  if (disc.status === 'gone') {
    const text = disc.type === 'swap' ? s.swapped : s.given
    return <p className="font-semibold text-muted">{text(disc.holder ?? '—')}</p>
  }
  if (disc.status === 'out') {
    const days = daysSince(disc.since)
    const late = days > OVERDUE_DAYS
    return (
      <p className={`font-semibold ${late ? 'text-red-600' : 'text-amber-700'}`}>
        {s.out(disc.holder ?? '—')} · {s.days(days)}
      </p>
    )
  }
  return (
    <p className="font-semibold text-emerald-700">
      {s.available}
      {disc.type === 'lend' && disc.queue[0] && ` · ${s.firstInLine(disc.queue[0])}`}
    </p>
  )
}

export function DiscCard({
  disc,
  me,
  busy,
  onAction,
}: {
  disc: Disc
  me: string
  busy: boolean
  onAction: (disc: Disc, action: Action) => void
}) {
  const [confirming, setConfirming] = useState(false)
  const actions = allowedActions(disc, me)

  return (
    <li
      className={`flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm ${
        disc.status === 'gone' ? 'opacity-60' : ''
      }`}
    >
      <div
        className="flex min-h-36 flex-col justify-between gap-4 p-4 text-white"
        style={{ background: cover(disc.title) }}
      >
        <span className="self-start rounded-md bg-black/30 px-2 py-1 text-xs font-bold">
          {ka.platform[disc.platform]}
        </span>
        <h2 className="line-clamp-3 text-xl leading-snug font-extrabold wrap-anywhere">
          {disc.title}
        </h2>
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4 text-sm wrap-anywhere">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${TYPE_STYLE[disc.type]}`}>
            {ka.type[disc.type]}
          </span>
          <span className="text-muted">{ka.condition[disc.condition]}</span>
        </div>
        <p>
          <span className="text-muted">{ka.owner}:</span> <b>{disc.owner}</b>
        </p>
        <StatusLine disc={disc} />
        {disc.type === 'swap' && disc.wants && (
          <p>
            <span className="text-muted">{ka.wants}</span> {disc.wants}
          </p>
        )}
        {disc.note && (
          <p className="whitespace-pre-line">
            <span className="text-muted">{ka.note}</span> {disc.note}
          </p>
        )}
        {disc.queue.length > 0 && (
          <p>
            <span className="text-muted">{disc.type === 'lend' ? ka.waitlist : ka.wanted}</span>{' '}
            {disc.queue.join(', ')}
          </p>
        )}

        {actions.length > 0 && (
          <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
            {confirming ? (
              <>
                <span className="font-semibold">{ka.actions.confirmDelete}</span>
                <button
                  className="btn-danger"
                  disabled={busy}
                  onClick={() => {
                    setConfirming(false)
                    onAction(disc, { kind: 'delete' })
                  }}
                >
                  {ka.actions.yesDelete}
                </button>
                <button className="btn-ghost" onClick={() => setConfirming(false)}>
                  {ka.actions.cancel}
                </button>
              </>
            ) : (
              actions.map((action) => (
                <button
                  key={action.kind === 'give' ? `give:${action.to}` : action.kind}
                  className={actionStyle(action.kind)}
                  disabled={busy}
                  onClick={() =>
                    action.kind === 'delete' ? setConfirming(true) : onAction(disc, action)
                  }
                >
                  {actionLabel(action, disc)}
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </li>
  )
}
