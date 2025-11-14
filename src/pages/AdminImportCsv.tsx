import { useMemo, useState, useEffect } from 'react'
import Papa from 'papaparse'
import { supabase } from '../lib/supabaseClient'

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
  const [agentId, setAgentId] = useState<string>('')
  const [agents, setAgents] = useState<{ user_id: string; role: string }[]>([])
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{created:number; skipped:number; errors:number} | null>(null)

  useEffect(() => {
    ;(async () => {
      const { data } = await supabase.from('profiles').select('user_id, role')
      setAgents((data || []) as any)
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
    if (!agentId) return alert('Selecciona un agente.')
    if (rows.length === 0) return alert('Sube un CSV primero.')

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
    let created = 0, errors = 0
    const chunk = 500
    for (let i=0; i<payload.length; i+=chunk) {
      const { error } = await supabase.from('leads').insert(payload.slice(i, i+chunk))
      if (error) errors += Math.min(chunk, payload.length - i)
      else created += Math.min(chunk, payload.length - i)
    }
    setLoading(false)
    setResult({ created, skipped: rows.length - (created + errors), errors })
  }

  return (
    <div className="card p-4 space-y-4">
      <h2 className="text-xl font-semibold">Importar CSV (asignación por lote)</h2>

      <div className="flex flex-wrap gap-3 items-start">
        <input type="file" accept=".csv" onChange={(e)=>onFile(e.target.files?.[0] || null)} />
        <select className="input" value={agentId} onChange={(e)=>setAgentId(e.target.value)}>
          <option value="">— Asignar a —</option>
          {agents.map(a => (
            <option key={a.user_id} value={a.user_id}>
              {a.user_id} {a.role === 'admin' ? '(admin)' : ''}
            </option>
          ))}
        </select>
        <button className="btn btn-primary" onClick={importNow} disabled={loading || !agentId || rows.length===0}>
          {loading ? 'Importando…' : 'Importar'}
        </button>
      </div>

      {rows.length>0 && (
        <>
          <div className="text-sm text-slate-600">Detectadas {rows.length} filas.</div>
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
