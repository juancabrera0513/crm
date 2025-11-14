import { useEffect } from 'react'

type Handlers = {
  onCall?: () => void
  onEmail?: () => void
  onSms?: () => void
  onNote?: () => void
  onNext?: () => void
  onPrev?: () => void
}

export default function HotkeysProvider({ handlers, children }: { handlers: Handlers; children: React.ReactNode }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (['INPUT','TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return
      const k = e.key.toLowerCase()
      if (k === 'c') handlers.onCall?.()
      if (k === 'e') handlers.onEmail?.()
      if (k === 's') handlers.onSms?.()
      if (k === 'n') handlers.onNote?.()
      if (k === 'j') handlers.onNext?.()
      if (k === 'k') handlers.onPrev?.()
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [handlers])

  return <>{children}</>
}
