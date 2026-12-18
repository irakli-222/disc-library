'use client'

import { useState } from 'react'

import type { DiscInput } from '@/lib/actions'
import { ka } from '@/lib/ka'
import { CONDITIONS, type Disc, PLATFORMS, TYPES } from '@/lib/rules'
import { Modal } from './Modal'

export function DiscForm({
  disc,
  busy,
  error,
  onSave,
  onClose,
}: {
  disc?: Disc
  busy: boolean
  error: string
  onSave: (input: DiscInput) => void
  onClose: () => void
}) {
  const [input, setInput] = useState({
    title: disc?.title ?? '',
    platform: disc?.platform ?? PLATFORMS[0],
    condition: disc?.condition ?? CONDITIONS[1],
    type: disc?.type ?? TYPES[0],
    wants: disc?.wants ?? '',
    note: disc?.note ?? '',
  })
  const set = (patch: Partial<typeof input>) => setInput((old) => ({ ...old, ...patch }))

  return (
    <Modal title={disc ? ka.form.editTitle : ka.form.addTitle} onClose={onClose}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          onSave(input)
        }}
      >
        <label className="block">
          <span className="label">{ka.form.game}</span>
          <input
            className="field"
            autoFocus
            required
            maxLength={120}
            placeholder={ka.form.gamePlaceholder}
            value={input.title}
            onChange={(e) => set({ title: e.target.value })}
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="label">{ka.form.platform}</span>
            <select
              className="field"
              value={input.platform}
              onChange={(e) => set({ platform: e.target.value as Disc['platform'] })}
            >
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {ka.platform[p]}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="label">{ka.form.condition}</span>
            <select
              className="field"
              value={input.condition}
              onChange={(e) => set({ condition: e.target.value as Disc['condition'] })}
            >
              {CONDITIONS.map((c) => (
                <option key={c} value={c}>
                  {ka.condition[c]}
                </option>
              ))}
            </select>
          </label>
        </div>

        <fieldset>
          <legend className="label">{ka.form.type}</legend>
          <div className="grid grid-cols-3 gap-2">
            {TYPES.map((t) => (
              <label
                key={t}
                className="cursor-pointer rounded-xl border border-line px-2 py-2.5 text-center text-sm font-semibold has-checked:border-brand has-checked:bg-brand/10 has-checked:text-brand-dark has-focus-visible:ring-4 has-focus-visible:ring-brand/15"
              >
                <input
                  type="radio"
                  name="type"
                  className="sr-only"
                  checked={input.type === t}
                  onChange={() => set({ type: t })}
                />
                {ka.form.typeHint[t]}
              </label>
            ))}
          </div>
        </fieldset>

        {input.type === 'swap' && (
          <label className="block">
            <span className="label">{ka.form.wants}</span>
            <input
              className="field"
              maxLength={200}
              placeholder={ka.form.wantsPlaceholder}
              value={input.wants}
              onChange={(e) => set({ wants: e.target.value })}
            />
          </label>
        )}

        <label className="block">
          <span className="label">{ka.form.note}</span>
          <textarea
            className="field"
            rows={2}
            maxLength={500}
            placeholder={ka.form.notePlaceholder}
            value={input.note}
            onChange={(e) => set({ note: e.target.value })}
          />
        </label>

        {error && (
          <p role="alert" className="text-sm font-semibold text-red-600">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-ghost" onClick={onClose}>
            {ka.actions.cancel}
          </button>
          <button className="btn-coral" disabled={busy || !input.title.trim()}>
            {ka.form.save}
          </button>
        </div>
      </form>
    </Modal>
  )
}
