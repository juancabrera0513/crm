import React from 'react'

type Kind = 'info' | 'success' | 'warning' | 'error'

export type AlertProps = {
  kind?: Kind
  /** Mensaje directo (opcional). Si pasas children, tiene prioridad children. */
  msg?: string
  /** Contenido libre dentro del alerta. */
  children?: React.ReactNode
  /** Título opcional */
  title?: string
  className?: string
  onClose?: () => void
}

const stylesByKind: Record<
  Kind,
  { bg: string; border: string; text: string; badge: string }
> = {
  info:    { bg: 'bg-blue-50',   border: 'border-blue-200',   text: 'text-blue-800',   badge: 'bg-blue-600 text-white' },
  success: { bg: 'bg-emerald-50',border: 'border-emerald-200',text: 'text-emerald-800',badge: 'bg-emerald-600 text-white' },
  warning: { bg: 'bg-amber-50',  border: 'border-amber-200',  text: 'text-amber-900',  badge: 'bg-amber-600 text-white' },
  error:   { bg: 'bg-rose-50',   border: 'border-rose-200',   text: 'text-rose-800',   badge: 'bg-rose-600 text-white' },
}

export default function Alert({
  kind = 'info',
  msg,
  children,
  title,
  className,
  onClose,
}: AlertProps) {
  const s = stylesByKind[kind]
  const body = children ?? msg

  return (
    <div className={`rounded-lg border p-3 ${s.bg} ${s.border} ${className ?? ''}`}>
      <div className="flex items-start gap-3">
        <span className={`inline-flex select-none rounded-md px-2 py-0.5 text-xs font-semibold ${s.badge}`}>
          {kind.toUpperCase()}
        </span>

        <div className="min-w-0 flex-1">
          {title && <div className={`text-sm font-medium ${s.text}`}>{title}</div>}
          {body && <div className={`text-sm ${s.text}`}>{body}</div>}
        </div>

        {onClose && (
          <button
            type="button"
            aria-label="Cerrar alerta"
            title="Cerrar"
            onClick={onClose}
            className="ml-2 inline-flex h-6 w-6 items-center justify-center rounded-md bg-white/60 text-slate-600 hover:bg-white"
          >
            ×
          </button>
        )}
      </div>
    </div>
  )
}
