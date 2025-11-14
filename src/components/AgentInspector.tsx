import React from 'react'
import { supabase } from '../lib/supabaseClient'
import LeadStatusCell from './LeadStatusCell'
import type { Lead } from '../types'

type Agent = { user_id: string; name: string | null; email: string | null }

export default function AgentInspector() {
  const [agents, setAgents] = React.useState<Agent[]>([])
  const [agentId, setAgentId] = React.useState<string | null>(null)
  const [rows, setRows] = React.useState<Lead[]>([])
  const [loading, setLoading] = React.useState(false)

  React.useEffect(() => {
    ;(async () => {
      const { data, error } = await supabase.from('profiles').select('user_id,name,email').eq('role','agent').order('name', { ascending: true })
      if (!error) setAgents((data as any) ?? [])
    })()
  }, [])

  const load = async (uid: string | null = agentId) => {
    if (!uid) return
    setLoading(true)
    const { data, error } = await supabase
      .from('leads')
      .select('*')
      .eq('assigned_to', uid)
      .order('created_at', { ascending: false })
    if (!error) setRows((data as any) ?? [])
    setLoading(false)
  }

  React.useEffect(() => { if (agentId) load(agentId) /* eslint-disable-next-line */ }, [agentId])

  const returnToPool = async (leadId: string) => {
    if (!confirm('Return this lead to the pool?')) return
    const { error } = await supabase.from('leads').update({ assigned_to: null, assigned_at: null }).eq('id', leadId)
    if (error) return alert(error.message)
    await load()
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <select className="border rounded-lg px-3 py-2" value={agentId ?? ''} onChange={(e) => setAgentId(e.target.value || null)}>
          <option value="">Select agent…</option>
          {agents.map(a => (
            <option key={a.user_id} value={a.user_id}>
              {a.name ?? a.email ?? a.user_id}
            </option>
          ))}
        </select>
        <button className="px-3 py-2 rounded border" onClick={() => load()} disabled={!agentId || loading}>
          Refresh
        </button>
      </div>

      {!agentId ? (
        <div className="text-gray-500">Choose an agent to inspect their leads.</div>
      ) : loading ? (
        <div className="p-4">Loading…</div>
      ) : rows.length === 0 ? (
        <div className="p-4 text-gray-500">No leads for this agent.</div>
      ) : (
        <div className="overflow-x-auto bg-white rounded-xl border">
          <table className="min-w-[920px] text-sm">
            <thead className="bg-gray-50">
              <tr>
                <TH>Name</TH><TH>Email</TH><TH>Phone</TH>
                <TH>Industry</TH><TH>State</TH><TH>Status</TH><TH>Actions</TH>
              </tr>
            </thead>
            <tbody>
              {rows.map(lead => (
                <tr key={lead.id} className="border-t">
                  <TD>{lead.name ?? '-'}</TD>
                  <TD>{lead.email ?? '-'}</TD>
                  <TD>{lead.phone ?? '-'}</TD>
                  <TD>{lead.industry ?? '-'}</TD>
                  <TD>{lead.state ?? '-'}</TD>
                  <TD>
                    <LeadStatusCell leadId={lead.id} value={lead.status} isAdmin={true} onChanged={load} />
                  </TD>
                  <TD>
                    <button className="px-2 py-1 text-xs rounded border hover:bg-gray-50"
                            onClick={() => returnToPool(lead.id)}>
                      Return to pool
                    </button>
                  </TD>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function TH({ children }: { children: React.ReactNode }) {
  return <th className="text-left p-3 whitespace-nowrap">{children}</th>
}
function TD({ children }: { children: React.ReactNode }) {
  return <td className="p-3 whitespace-nowrap">{children}</td>
}
