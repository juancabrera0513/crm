import React, { useEffect, useMemo, useState } from 'react'
import { supabase } from '../lib/supabaseClient'
import LeadsTable from '../components/LeadsTable'
import LeadStatusCell from '../components/LeadStatusCell'
import LeadHistory from '../components/LeadHistory'
import { fetchLeads, refreshExpiredLeads, type LeadsQuery } from '../lib/leadAssignments'
import type { Lead } from '../types'

type Role = 'admin' | 'agent' | null

export default function LeadsPage() {
  const [role, setRole] = useState<Role>(null)
  const [loadingRole, setLoadingRole] = useState(true)

  useEffect(() => {
    ;(async () => {
      const { data: u } = await supabase.auth.getUser()
      const uid = u?.user?.id
      if (!uid) { setRole('agent'); setLoadingRole(false); return }
      const { data, error } = await supabase.from('profiles').select('role').eq('user_id', uid).maybeSingle()
      setRole(error ? 'agent' : ((data as any)?.role ?? 'agent'))
      setLoadingRole(false)
    })()
  }, [])

  if (loadingRole) return <div className="p-6">Loading…</div>
  return <LeadsList isAdmin={role === 'admin'} />
}

function LeadsList({ isAdmin }: { isAdmin: boolean }) {
  const [filters, setFilters] = useState({
    search: '',
    status: 'ALL',
    scope: isAdmin ? ('ALL' as 'ALL' | 'POOL' | 'MINE') : ('POOL' as 'POOL' | 'MINE'),
    industry: '',
    state: '',
  })

  const [rows, setRows] = useState<Lead[]>([])
  const [count, setCount] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [historyFor, setHistoryFor] = useState<string | null>(null)

  const pageSize = 20
  const from = (page - 1) * pageSize
  const to = from + pageSize - 1

  const query: LeadsQuery = useMemo(() => {
    const scope = isAdmin ? (filters.scope as any) : (filters.scope === 'MINE' ? 'MINE' : 'POOL')
    return {
      search: filters.search.trim() || undefined,
      status: filters.status,
      scope,
      industry: filters.industry.trim() || undefined,
      state: filters.state.trim() || undefined,
    }
  }, [filters, isAdmin])

  const load = async () => {
    setLoading(true)
    try {
      await refreshExpiredLeads()
      const { rows, count } = await fetchLeads(query, { from, to })
      setRows(rows); setCount(count)
      setSelected((old) => {
        const ids = new Set(rows.map((r) => r.id))
        const next = new Set<string>(); for (const id of old) if (ids.has(id)) next.add(id)
        return next
      })
    } catch (e: any) {
      alert(e?.message ?? 'Error loading leads')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { setPage(1) }, [filters])
  useEffect(() => { load() /* eslint-disable-next-line */ }, [page, query.search, query.status, query.scope, query.industry, query.state])

  const totalPages = count ? Math.max(1, Math.ceil(count / pageSize)) : 1

  const onToggle = (id: string) => {
    setSelected((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })
  }
  const onToggleAll = (checked: boolean) => setSelected(checked ? new Set(rows.map((r) => r.id)) : new Set())

  const assignSelected = async () => {
    if (filters.scope !== 'POOL') return alert('Switch to POOL to assign from the pool.')
    if (selected.size === 0) return alert('Select at least one lead from the pool.')
    try {
      const ids = Array.from(selected)
      const { data, error } = await supabase.rpc('assign_leads_to_self', { lead_ids: ids })
      if (error) throw error
      alert(`Assigned ${data?.assigned ?? ids.length} lead(s). Remaining capacity: ${data?.remaining ?? '—'}`)
      setSelected(new Set()); await load()
    } catch (e: any) { alert(e?.message ?? 'Assignment error') }
  }

  // asignar individual (para botón por fila en POOL-agente)
  const assignOne = async (id: string) => {
    try {
      const { data, error } = await supabase.rpc('assign_leads_to_self', { lead_ids: [id] })
      if (error) throw error
      alert(`Assigned 1 lead. Remaining capacity: ${data?.remaining ?? '—'}`)
      await load()
    } catch (e: any) { alert(e?.message ?? 'Assignment error') }
  }

  const isAgent = !isAdmin
  const isPoolForAgent = isAgent && filters.scope === 'POOL'

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Leads</h1>

        {filters.scope === 'POOL' && (
          <div className="flex items-center gap-2">
            <button className="px-3 py-2 rounded border hover:bg-gray-50" onClick={() => refreshExpiredLeads().then(load)}>
              Refresh pool
            </button>
            {isAgent && (
              <button className="px-3 py-2 rounded bg-emerald-600 text-white disabled:opacity-50"
                      onClick={assignSelected} disabled={selected.size === 0 || loading}>
                Assign to me ({selected.size})
              </button>
            )}
          </div>
        )}
      </div>

      <Filters value={filters} onChange={setFilters} isAdmin={isAdmin} />

      {loading ? (
        <div className="p-6 text-center">Loading…</div>
      ) : (
        <LeadsTable
          rows={rows}
          selected={selected}
          onToggle={onToggle}
          onToggleAll={onToggleAll}
          selectable={filters.scope === 'POOL'}
          statusCell={
            // Admin: siempre editable; Agente: editable solo en "MINE" (NO en POOL)
            isAdmin || !isPoolForAgent
              ? (lead) => (
                  <LeadStatusCell
                    leadId={lead.id}
                    value={lead.status}
                    isAdmin={isAdmin}
                    onChanged={load}
                  />
                )
              : undefined
          }
          actions={(lead) =>
            isPoolForAgent ? (
              // AGENTE en POOL: botón Assign por fila
              <button
                className="px-2 py-1 text-xs rounded border hover:bg-gray-50"
                onClick={() => assignOne(lead.id)}
                title="Assign this lead to me"
              >
                Assign
              </button>
            ) : (
              // Cualquier otro caso (admin o agente fuera de pool): botón History
              <button
                className="px-2 py-1 text-xs rounded border hover:bg-gray-50"
                onClick={() => setHistoryFor(lead.id)}
                title="View history"
              >
                History
              </button>
            )
          }
          showAssignmentColumn={isAdmin}   // agentes no ven Assignment
          showCreatedColumn={isAdmin}      // agentes no ven Created
        />
      )}

      <div className="flex gap-2 justify-end">
        <button className="px-3 py-2 rounded border disabled:opacity-50"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1 || loading}>
          Prev
        </button>
        <button className="px-3 py-2 rounded border disabled:opacity-50"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page >= totalPages || loading}>
          Next
        </button>
      </div>

      {historyFor && <LeadHistory leadId={historyFor} open={true} onClose={() => setHistoryFor(null)} />}
    </div>
  )
}

function Filters({
  value, onChange, isAdmin,
}: {
  value: { search: string; status: string; scope: 'POOL'|'MINE'|'ALL'; industry: string; state: string }
  onChange: (v: any) => void
  isAdmin: boolean
}) {
  const set = (k: keyof typeof value, v: any) => onChange({ ...value, [k]: v })
  const STATUS_OPTIONS = ['ALL','NEW','PENDING','CONTACTED','APPOINTMENT','SHOW','WON','LOST','DO_NOT_CONTACT']
  return (
    <div className="grid grid-cols-1 md:grid-cols-6 gap-3 p-3 bg-white rounded-xl border">
      <input className="border rounded-lg px-3 py-2" placeholder="Search: name, email, phone, website…"
             value={value.search} onChange={(e) => set('search', e.target.value)} />
      <select className="border rounded-lg px-3 py-2" value={value.status} onChange={(e) => set('status', e.target.value)}>
        {STATUS_OPTIONS.map((s) => (
          <option key={s} value={s} disabled={!isAdmin && ['SHOW','WON','LOST'].includes(s)}>
            {s}{!isAdmin && ['SHOW','WON','LOST'].includes(s) ? ' (admin)' : ''}
          </option>
        ))}
      </select>
      <select className="border rounded-lg px-3 py-2" value={value.scope} onChange={(e) => set('scope', e.target.value as any)}>
        <option value="POOL">Pool (unassigned)</option>
        <option value="MINE">My Leads</option>
        {isAdmin && <option value="ALL">All</option>}
      </select>
      <input className="border rounded-lg px-3 py-2" placeholder="Industry"
             value={value.industry} onChange={(e) => set('industry', e.target.value)} />
      <input className="border rounded-lg px-3 py-2" placeholder="State (e.g. MO, NY)"
             value={value.state} onChange={(e) => set('state', e.target.value)} />
      <div className="flex items-center justify-end">
        <button className="px-3 py-2 rounded border" onClick={() => onChange({ ...value, search:'', status:'ALL', industry:'', state:'' })}>
          Clear
        </button>
      </div>
    </div>
  )
}
