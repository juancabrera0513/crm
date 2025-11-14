import { useMemo, useState } from 'react'
import Alert from '@/components/Alert' // o '../components/Alert' según tu ruta

export type Template = {
  id: string
  name: string
  channel: 'EMAIL' | 'SMS' | 'WHATSAPP'
  body: string
}

const DEFAULTS: Template[] = [
  {
    id: 't1',
    name: 'Primer contacto (web)',
    channel: 'EMAIL',
    body:
      'Hola {name}, soy {your_name} de Domi. Revisé {website} y tengo ideas rápidas para mejorar captación. ¿Te viene una llamada corta mañana?'
  },
  {
    id: 't2',
    name: 'Seguimiento breve (SMS)',
    channel: 'SMS',
    body:
      'Hola {name}, soy {your_name}. ¿Pudiste ver mi propuesta? Si quieres, te mando 2 opciones rápidas.'
  },
  {
    id: 't3',
    name: 'WhatsApp demo',
    channel: 'WHATSAPP',
    body:
      '¡Hola {name}! Soy {your_name}. Te puedo enviar un video corto con el demo. ¿Te lo comparto por aquí?'
  },
]

export default function MessageTemplates({
  onPick,
}: {
  onPick: (tpl: Template) => void
}) {
  const [list, setList] = useState<Template[]>(DEFAULTS)
  const [filter, setFilter] = useState<'ALL' | 'EMAIL' | 'SMS' | 'WHATSAPP'>('ALL')
  const filtered = useMemo(
    () => list.filter(t => filter === 'ALL' ? true : t.channel === filter),
    [list, filter]
  )

  const [openNew, setOpenNew] = useState(false)
  const [draft, setDraft] = useState<Template>({
    id: '', name: '', channel: 'EMAIL', body: ''
  })
  const [notice, setNotice] = useState<{kind:'success'|'error'|'info', msg:string}|null>(null)

  const save = () => {
    if (!draft.name.trim() || !draft.body.trim()) {
      setNotice({ kind: 'error', msg: 'Completa nombre y contenido' }); return
    }
    const id = draft.id || `tpl_${Date.now()}`
    const next = draft.id
      ? list.map(t => t.id === draft.id ? draft : t)
      : [...list, { ...draft, id }]
    setList(next)
    setOpenNew(false)
    setNotice({ kind: 'success', msg: 'Plantilla guardada' })
    setDraft({ id:'', name:'', channel:'EMAIL', body:'' })
  }

  const edit = (t: Template) => { setDraft(t); setOpenNew(true) }
  const del = (id: string) => { setList(list.filter(t => t.id !== id)) }

  return (
    <div className="space-y-3">
      {notice && <Alert kind={notice.kind} onClose={()=>setNotice(null)}>{notice.msg}</Alert>}

      <div className="flex flex-wrap gap-2 items-center">
        <select className="input" value={filter} onChange={e=>setFilter(e.target.value as any)}>
          <option value="ALL">Todos</option>
          <option value="EMAIL">Email</option>
          <option value="SMS">SMS</option>
          <option value="WHATSAPP">WhatsApp</option>
        </select>
        <button className="btn btn-primary" onClick={()=>setOpenNew(true)}>Nueva plantilla</button>
        <div className="text-xs text-slate-500">
          Variables: <code>{'{name}'}</code>, <code>{'{website}'}</code>, <code>{'{your_name}'}</code>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map(t => (
          <div key={t.id} className="card p-3 space-y-2">
            <div className="text-xs uppercase tracking-wide text-slate-500">{t.channel}</div>
            <div className="font-semibold">{t.name}</div>
            <div className="text-sm whitespace-pre-wrap">{t.body}</div>
            <div className="flex gap-2">
              <button className="btn btn-ghost" onClick={()=>onPick(t)}>Usar</button>
              <button className="btn btn-ghost" onClick={()=>edit(t)}>Editar</button>
              <button className="btn btn-ghost" onClick={()=>del(t.id)}>Borrar</button>
            </div>
          </div>
        ))}
      </div>

      {openNew && (
        <div className="card p-4 space-y-3">
          <div className="flex gap-2">
            <input className="input flex-1" placeholder="Nombre de la plantilla"
                   value={draft.name} onChange={e=>setDraft({...draft, name: e.target.value})} />
            <select className="input !w-auto"
                    value={draft.channel}
                    onChange={e=>setDraft({...draft, channel: e.target.value as any})}>
              <option value="EMAIL">Email</option>
              <option value="SMS">SMS</option>
              <option value="WHATSAPP">WhatsApp</option>
            </select>
          </div>
          <textarea className="input min-h-[120px]" placeholder="Contenido…"
                    value={draft.body} onChange={e=>setDraft({...draft, body: e.target.value})} />
          <div className="flex gap-2">
            <button className="btn btn-primary" onClick={save}>Guardar</button>
            <button className="btn btn-ghost" onClick={()=>setOpenNew(false)}>Cancelar</button>
          </div>
        </div>
      )}
    </div>
  )
}
