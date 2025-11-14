import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import LeadsTable from '../components/LeadsTable';
import LeadStatusCell from '../components/LeadStatusCell';
import LeadQuickActions from '../components/LeadQuickActions';
import LeadHistory from '../components/LeadHistory';
import { fetchLeads, type LeadsQuery } from '../lib/leadAssignments';
import type { Lead } from '../types';

export default function Dashboard() { return <AgentDashboard />; }

function AgentDashboard() {
  const [stats, setStats] = useState<{ assigned_now: number; contacts_this_week: number } | null>(null);
  const [rows, setRows] = useState<Lead[]>([]);
  const [count, setCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const pageSize = 10;
  const [page, setPage] = useState(1);
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  const [historyFor, setHistoryFor] = useState<string | null>(null);
  const query: LeadsQuery = useMemo(() => ({ scope: 'MINE', status: 'ALL' }), []);

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [page]);

  const load = async () => {
    setLoading(true); setErrorMsg(null);
    try {
      const [{ rows, count }, kpi] = await Promise.all([
        fetchLeads(query, { from, to }),
        fetchAgentKpis(),
      ]);
      setRows(rows); setCount(count); setStats(kpi);
    } catch (e: any) { setErrorMsg(e?.message ?? 'Error loading dashboard'); }
    finally { setLoading(false); }
  };

  const weeklyTarget = 10;
  const done = stats?.contacts_this_week ?? 0;
  const pct = Math.min(100, Math.round((done / weeklyTarget) * 100));
  const totalPages = count ? Math.max(1, Math.ceil(count / pageSize)) : 1;

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">My Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard title="Assigned (current)" value={stats?.assigned_now ?? 0} />
        <StatCard title="Leads contacted this week" value={`${done} / ${weeklyTarget}`} />
        <div className="rounded-xl border bg-white p-4">
          <div className="text-sm text-gray-500 mb-2">Weekly goal</div>
          <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-3 bg-emerald-600" style={{ width: `${pct}%` }} />
          </div>
          <div className="text-xs text-gray-500 mt-2">{pct}% completed</div>
        </div>
      </div>

      <div className="rounded-xl border bg-white p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="font-medium">My assigned leads</div>
          <div className="text-sm text-gray-500">{count ?? 0} results</div>
        </div>

        {errorMsg && (
          <div className="mb-3 rounded-lg border border-rose-200 bg-rose-50 text-rose-800 p-3 text-sm">
            {errorMsg}
          </div>
        )}

        {loading ? (
          <div className="p-6 text-center">Loading…</div>
        ) : (
          <LeadsTable
            rows={rows}
            selected={new Set()}
            onToggle={() => {}}
            onToggleAll={() => {}}
            selectable={false}
            statusCell={(lead) => (
              <LeadStatusCell
                leadId={lead.id}
                value={lead.status}
                isAdmin={false}
                onChanged={load}
              />
            )}
            actions={(lead) => (
              <div className="space-y-1">
                <LeadQuickActions
                  leadId={lead.id}
                  phone={lead.phone}
                  email={lead.email}
                  onDone={load}
                  size="sm" 
                />
                <button
                  className="px-2 py-1 text-xs rounded border hover:bg-gray-50"
                  onClick={() => setHistoryFor(lead.id)}
                  title="View history"
                >
                  History
                </button>
              </div>
            )}
            showAssignmentColumn={false}
            showCreatedColumn={false}
          />
        )}

        <div className="flex gap-2 justify-end mt-3">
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
      </div>

      {historyFor && <LeadHistory leadId={historyFor} open={true} onClose={() => setHistoryFor(null)} />}
    </div>
  );
}

function StatCard({ title, value }: { title: string; value: number | string }) {
  return (
    <div className="rounded-xl border bg-white p-4">
      <div className="text-sm text-gray-500">{title}</div>
      <div className="text-2xl font-semibold">{value}</div>
    </div>
  );
}

async function fetchAgentKpis(): Promise<{ assigned_now: number; contacts_this_week: number }> {
  const { data: u } = await supabase.auth.getUser();
  const uid = u?.user?.id;
  if (!uid) return { assigned_now: 0, contacts_this_week: 0 };

  const [{ count: assigned }, { data: kpiRow, error }] = await Promise.all([
    supabase.from('leads').select('id', { count: 'exact', head: true }).eq('assigned_to', uid),
    supabase.from('agent_weekly_kpis').select('contacts_this_week').eq('agent_id', uid).maybeSingle(),
  ]);

  const contacts_this_week = error ? 0 : (kpiRow as any)?.contacts_this_week ?? 0;
  return { assigned_now: assigned ?? 0, contacts_this_week };
}
