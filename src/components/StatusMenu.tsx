import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { LeadStatus } from '@/types'

export default function StatusMenu({
  anchorRef,
  value,
  options,
  onSelect,
  onClose,
}: {
  anchorRef: React.RefObject<HTMLElement>
  value: LeadStatus
  options: LeadStatus[]
  onSelect: (s: LeadStatus) => void
  onClose: () => void
}) {
  const [pos, setPos] = useState<{ top: number; left: number; width: number }>({ top: 0, left: 0, width: 200 })
  const panelRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = anchorRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const width = 200
    setPos({ top: r.bottom + window.scrollY + 6, left: r.left + window.scrollX, width })
  }, [anchorRef])

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      const p = panelRef.current
      if (!p) return
      if (p.contains(e.target as Node)) return
      if (anchorRef.current?.contains(e.target as Node)) return
      onClose()
    }
    const onEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onEsc)
    return () => {
      document.removeEventListener('mousedown', onDoc)
      document.removeEventListener('keydown', onEsc)
    }
  }, [onClose, anchorRef])

  return createPortal(
    <div
      ref={panelRef}
      className="z-[9999] rounded-md border bg-white p-1 shadow-xl"
      style={{ position: 'absolute', top: pos.top, left: pos.left, width: pos.width }}
    >
      {options.map((s) => (
        <button
          key={s}
          className={`btn btn-ghost btn-sm w-full justify-start ${s === value ? 'bg-slate-100' : ''}`}
          onClick={() => onSelect(s)}
        >
          {s.replace(/_/g, ' ')}
        </button>
      ))}
    </div>,
    document.body
  )
}
