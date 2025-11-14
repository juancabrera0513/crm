import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

type Opt = { id: string; label: string }

export default function AgentPicker({ value, onChange }: { value?: string; onChange: (id: string)=>void }) {
  const [opts, setOpts] = useState<Opt[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(()=> {
    ;(async ()=>{
      setLoading(true)
      // owners que tienen leads
      const { data: owners } = await supabase.from('leads').select('owner_id').neq('owner_id', null)
      const ids = Array.from(new Set((owners??[]).map(o=>o.owner_id))).filter(Boolean) as string[]

      // intenta traer perfiles para mostrar "role: user_id"
      const { data: profs } = await supabase.from('profiles').select('user_id, role').in('user_id', ids)

      const map = new Map(profs?.map(p=>[p.user_id, p.role]) ?? [])
      const options: Opt[] = ids.map(id => ({ id, label: `${map.get(id) ?? 'agent'} · ${id.slice(0,8)}…` }))
      setOpts(options)
      setLoading(false)
    })()
  },[])

  return (
    <select className="input" value={value ?? ''} onChange={e=>onChange(e.target.value)} disabled={loading}>
      <option value="">Todos</option>
      {opts.map(o=>(
        <option key={o.id} value={o.id}>{o.label}</option>
      ))}
    </select>
  )
}
