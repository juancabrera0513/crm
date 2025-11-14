import React, { useMemo, useState } from 'react'
import Papa from 'papaparse'
import { supabase } from '../lib/supabaseClient'
import type { Lead } from '../types'

type Row = {
  name?: string
  phone?: string
  email?: string
  website?: string
  industry?: string
  address?: string
  source?: string
}

export default function AdminImportCsv() {
  const [rows, setRows] = useState<Row[]>([])
  const [agentId, setAgentId] = useState<string>('') // owner_id
  const [agents, setAgents] = useState<{ id: string; email: string }[]>([])
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{created:number; skipped:number; errors:number; msg?:string} | null>(null)

  React.useEffect(() => {
    // Cargar lista de agentes (todos los users; si tienes role=agent en profiles, filtramos)
    ;(async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('user_id, role')
      if (error) return
      const onlyAgents = (data || []).filter((p:any) => p.role !== 'admin')
      if (onlyAgents.length === 0) {
        // fallback: todos los auth.users por si aún no marcaste roles
        const { data: users } = await supabase.auth.admin.listUsers()
        setAgents((users?.users || []).map(u => ({ id: u.id, email: (u.email || 'sin-email') })))
        return
      }
      // Obtener emails (hay que mapear a auth.users)
      const ids = onlyAgents.map((p:any)=>p.user_id)
      const { data: emails } = await supabase.auth.admin.listUsers()
      const emailMap = new Map((emails?.users || []).map(u => [u.id, u.email || '']))
      setAgents(ids.map((id:string)=>({ id, email: emailMap.get(id) || id })))
    })()
  }, [])

  const preview = useMemo(()=> rows.slice(0,10), [rows])

  const onFile = (f: File | null) => {
    if (!f) return
    setRows([])
    setResult(null)
    Papa.parse<Row>(f, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim().toLowerCase(),
      complete: (res) => {
        const data = (res.data as any[]).map(r => ({
          name: r.name ?? r.title ?? r.business ?? r.company ?? '',
          phone: r.phone ?? r.telephone ?? r['phone number'] ?? '',
          email: r.email ?? '',
          website: r.website ?? r.url ?? '',
          industry: r.industry ?? r.category ?? '',
          address: r.address ?? '',
          source: r.source ?? 'manual'
        }))
        setRows(data)
      }
    })
  }

  const importNow = async () => {
    if (!agentId) return alert('Selecciona un agente para asignar los leads.')
    if (rows.length === 0) return alert('Primero sube un CSV.')

    const payload = rows
      .filter(r => (r.name && r.name.trim()) || r.phone || r.email)
      .map(r => ({
        owner_id: agentId,
        name: r.name?.trim() || 'Sin nombre',
        phone: r.phone?.trim() || null,
        email: r.email?.trim() || null,
        website: r.website?.trim() || null,
        industry: r.industry?.trim() || null,
        address: r.address?.trim() || null,
        source: r.source?.trim() || 'manual',
        status: 'NEW'
      }))

    setLoading(true)
    setResult(null)

    const chunk = 500
    let created = 0, errors = 0
    for (let i = 0; i < payload.length; i += chunk) {
      const slice = payload.slice(i, i + chunk)
      const { error, status } = await supabase.from('leads').insert(slice)
      if (error) { errors += slice.length }
      else { created += slice.length }
    }

    setLoading(false)
    setResult({ created, skipped: rows.length - (created + errors), errors })
  }

  return (
    <div className="card p-4 space-y-4">
      <h2 className="text-xl font-semibold">Importar CSV (Asignación por lote)</h2>

      <div className="flex flex-col sm:flex-row gap-3 items-start">
        <input type="file" accept=".csv" onChange={(e)=>onFile(e.target.files?.[0] || null)} />
        <select className="input" value={agentId} onChange={(e)=>setAgentId(e.target.value)}>
          <option value="">— Asignar a agente —</option>
          {agents.map(a => (
            <option key={a.id} value={a.id}>{a.email}</option>
          ))}
        </select>
        <button className="btn btn-primary" onClick={importNow} disabled={loading || !agentId || rows.length===0}>
          {loading ? 'Importando…' : 'Importar'}
        </button>
      </div>

      {rows.length > 0 && (
        <>
          <div className="text-sm text-slate-600">
            {rows.length} filas detectadas. Campos esperados: <code>name, phone, email, website, industry, address, source</code>.
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left text-slate-600">
                  <th className="py-2 px-3">name</th>
                  <th className="py-2 px-3">phone</th>
                  <th className="py-2 px-3">email</th>
                  <th className="py-2 px-3">website</th>
                  <th className="py-2 px-3">industry</th>
                  <th className="py-2 px-3">address</th>
                  <th className="py-2 px-3">source</th>
                </tr>
              </thead>
              <tbody>
                {preview.map((r, i) => (
                  <tr key={i} className="border-t border-slate-100">
                    <td className="py-2 px-3">{r.name}</td>
                    <td className="py-2 px-3">{r.phone}</td>
                    <td className="py-2 px-3">{r.email}</td>
                    <td className="py-2 px-3">{r.website}</td>
                    <td className="py-2 px-3">{r.industry}</td>
                    <td className="py-2 px-3">{r.address}</td>
                    <td className="py-2 px-3">{r.source}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {result && (
        <div className="text-sm">
          <div><b>Importados:</b> {result.created}</div>
          <div><b>Saltados:</b> {result.skipped}</div>
          <div><b>Errores:</b> {result.errors}</div>
        </div>
      )}
    </div>
  )
}
