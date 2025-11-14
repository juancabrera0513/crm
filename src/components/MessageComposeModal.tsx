import { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import type { Template } from './MessageTemplates'

export default function MessageComposeModal({
  open,
  onClose,
  template,
  lead,
  onSend,
}: {
  open: boolean
  onClose: () => void
  template: Template | null
  lead: { name?: string | null; website?: string | null; email?: string | null; phone?: string | null } | null
  onSend: (body: string) => void
}) {
  const [yourName, setYourName] = useState<string>('')
  const [body, setBody] = useState('')

  useEffect(() => {
    ;(async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase.from('profiles').select('display_name').eq('user_id', user.id).single()
      setYourName((data?.display_name as string) || (user.email ?? ''))
    })()
  }, [])

  useEffect(() => {
    if (!template || !lead) { setBody(''); return }
    const map: Record<string, string> = {
      name: lead.name || '',
      website: lead.website || '',
      your_name: yourName || '',
    }
    const txt = template.body.replace(/\{(\w+)\}/g, (_, k) => map[k] ?? '')
    setBody(txt)
  }, [template, lead, yourName])

  const disabled = !open || !template || !lead

  if (!open) return null

  return (
    <div className="fixed inset-0 bg-black/30 grid place-items-center p-4 z-50">
      <div className="card p-4 w-full max-w-2xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="font-semibold">Redactar mensaje · {template?.channel}</div>
          <button className="btn btn-ghost" onClick={onClose}>Cerrar</button>
        </div>

        <div className="text-sm text-slate-600">
          Para: <b>{lead?.name || '(sin nombre)'}</b> {lead?.email ? `· ${lead.email}` : lead?.phone ? `· ${lead.phone}` : ''}
        </div>

        <textarea className="input min-h-[180px]" value={body} onChange={e=>setBody(e.target.value)} disabled={disabled} />

        <div className="flex gap-2">
          <button className="btn btn-primary" disabled={disabled || !body.trim()} onClick={()=>onSend(body)}>
            Copiar / Enviar
          </button>
          <button className="btn btn-ghost" onClick={()=>{
            navigator.clipboard.writeText(body)
          }}>Copiar al portapapeles</button>
        </div>

        <div className="text-xs text-slate-500">
          Tip: pega este texto en tu cliente de correo/WhatsApp. (La integración directa con Twilio la añadimos luego.)
        </div>
      </div>
    </div>
  )
}
