'use client'

import { useEffect, useRef } from 'react'

/** Native <dialog>: focus trap, Esc and backdrop included. Without onClose it can't be dismissed. */
export function Modal({
  title,
  onClose,
  children,
}: {
  title: string
  onClose?: () => void
  children: React.ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    dialog?.showModal()
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        onClose?.()
      }}
      // Chrome lets a second Esc skip onCancel: reopen if the dialog must stay
      onKeyDown={(e) => {
        if (e.key !== 'Escape') return
        e.preventDefault()
        onClose?.()
      }}
      className="m-auto max-h-[92dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl bg-white p-5 text-ink shadow-2xl backdrop:bg-ink/50 sm:p-6"
    >
      <h2 className="mb-4 text-xl font-extrabold">{title}</h2>
      {children}
    </dialog>
  )
}
