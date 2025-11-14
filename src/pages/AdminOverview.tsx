import React from 'react'
import { supabase } from '../lib/supabaseClient'
import AgentInspector from '../components/AgentInspector'

type Row = {
  agent_id: string
  agent_name: string | null
  assigned_now: number
  contacts_this_week: number
}

export default function AdminOverview() {
  const [rows, setRows] = React.useState<Row[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    ;(async () => {
      setLoading(true)
      const { data, error } = await supabase
        .from('admin_agent_kpi_summary')
        .select('agent_id,agent_name,assigned_now,contacts_this_week')
      if (!error) setRows((data as any) ?? [])
      setLoading(false)
    })()
  }, [])

  const weeklyTarget = 10

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h1 className="text-xl font-semibold">Agent Summary</h1>
        {loading ? (
          <div className="p-6 text-center">Loading…</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-[720px] text-sm bg-white rounded-xl border">
              <thead className="bg-gray-50">
                <tr>
                  <TH>Agent</TH>
                  <TH>Assigned (now)</TH>
                  <TH>Leads contacted this week</TH>
                  <TH>Goal (10)</TH>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const pct = Math.min(100, Math.round((r.contacts_this_week / weeklyTarget) * 100))
                  const lamp =
                    r.contacts_this_week >= weeklyTarget ? 'bg-emerald-500' :
                    r.contacts_this_week >= 7 ? 'bg-yellow-500' : 'bg-red-500'
                  return (
                    <tr key={r.agent_id} className="border-t">
                      <TD>{r.agent_name ?? r.agent_id}</TD>
                      <TD>{r.assigned_now}</TD>
                      <TD>
                        <div className="flex items-center gap-3">
                          <span>{r.contacts_this_week}</span>
                          <div className="w-40 h-2 bg-gray-100 rounded">
                            <div className={`h-2 ${lamp} rounded`} style={{ width: `${pct}%` }} />
                          </div>
                          <span className="text-xs text-gray-500">{pct}%</span>
                        </div>
                      </TD>
                      <TD>{weeklyTarget}</TD>
                    </tr>
                  )
                })}
                {rows.length === 0 && (
                  <tr><TD colSpan={4}><div className="p-6 text-center text-gray-500">No agents</div></TD></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Agent Inspector</h2>
        <p className="text-sm text-gray-600">Selecciona un agente para ver y editar sus leads (status) o devolverlos al pool.</p>
        <AgentInspector />
      </section>
    </div>
  )
}

function TH({ children }: { children: React.ReactNode }) {
  return <th className="text-left p-3 whitespace-nowrap">{children}</th>
}
function TD({ children, colSpan }: { children: React.ReactNode; colSpan?: number }) {
  return <td className="p-3 whitespace-nowrap" colSpan={colSpan}>{children}</td>
}
