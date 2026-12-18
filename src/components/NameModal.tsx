'use client'

import { useState } from 'react'

import { ka } from '@/lib/ka'
import { Modal } from './Modal'

export function NameModal({
  name,
  onSave,
  onClose,
}: {
  name: string
  onSave: (name: string) => void
  onClose?: () => void
}) {
  const [value, setValue] = useState(name)
  return (
    <Modal title={ka.nameModal.title} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (value.trim()) onSave(value)
        }}
      >
        <p className="mb-4 text-sm text-muted">{ka.nameModal.text}</p>
        <input
          className="field"
          autoFocus
          required
          maxLength={60}
          autoComplete="name"
          aria-label={ka.nameModal.placeholder}
          placeholder={ka.nameModal.placeholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <div className="mt-5 flex justify-end gap-2">
          {onClose && (
            <button type="button" className="btn-ghost" onClick={onClose}>
              {ka.actions.cancel}
            </button>
          )}
          <button className="btn-coral" disabled={!value.trim()}>
            {ka.nameModal.save}
          </button>
        </div>
      </form>
    </Modal>
  )
}
