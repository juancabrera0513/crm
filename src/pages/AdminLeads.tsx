// src/pages/AdminLeads.tsx
import React, { useEffect, useMemo, useState } from 'react';
import Papa from 'papaparse';
import { supabase } from '../lib/supabaseClient';
import StatusChip from '../components/StatusChip';
import { fetchLeads, type LeadsQuery, refreshExpiredLeads } from '../lib/leadAssignments';
import type { Lead } from '../types';

type CSVRow = {
  name?: string;
  email?: string;
  phone?: string;
  industry?: string;
  state?: string;
  website?: string;
  status?: string;
  notes?: string;
};

export default function AdminLeads() {
  const [isAdmin, setIsAdmin] = useState(false);

  const [filters, setFilters] = useState<{
    search: string;
    status: string;
    scope: 'POOL' | 'ALL';
    industry: string;
    state: string;
  }>({
    search: '',
    status: 'ALL',
    scope: 'POOL',
    industry: '',
    state: '',
  });

  const [rows, setRows] = useState<Lead[]>([]);
  const [count, setCount] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState(1);
  const pageSize = 50;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  useEffect(() => {
    (async () => {
      const { data: u } = await supabase.auth.getUser();
      const uid = u?.user?.id;
      if (!uid) {
        setIsAdmin(false);
        return;
      }
      const { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('user_id', uid)
        .maybeSingle();

      const role = (error ? null : (data as any)?.role) as 'admin' | 'agent' | null;
      setIsAdmin(role === 'admin');
    })();
  }, []);

  const query: LeadsQuery = useMemo(() => {
    return {
      search: filters.search.trim() || undefined,
      status: filters.status,
      scope: filters.scope === 'ALL' ? 'ALL' : 'POOL',
      industry: filters.industry.trim() || undefined,
      state: filters.state.trim() || undefined,
    };
  }, [filters]);

  const load = async () => {
    setLoading(true);
    try {
      const { rows, count } = await fetchLeads(query, { from, to });
      setRows(rows);
      setCount(count);
    } catch (e: any) {
      alert(e?.message ?? 'Error loading leads');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPage(1);
  }, [filters.search, filters.status, filters.scope, filters.industry, filters.state]);

  useEffect(() => {
    if (isAdmin) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, page, query.scope, query.status, query.search, query.industry, query.state]);

  if (!isAdmin) {
    return <div className="text-center p-6">Admins only.</div>;
  }

  const totalPages = count ? Math.max(1, Math.ceil(count / pageSize)) : 1;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Lead Pool (Admin)</h1>
        <button
          className="px-3 py-2 rounded-lg border hover:bg-gray-50"
          onClick={() => refreshExpiredLeads().then(load)}
          title="Refresh pool (expire >48h)"
        >
          Refresh pool
        </button>
      </div>

      <PoolFilters value={filters} onChange={setFilters} />

      <Uploader onDone={load} />

      <div className="overflow-x-auto bg-white rounded-xl border">
        {loading ? (
          <div className="p-6 text-center">Loading...</div>
        ) : (
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left p-3">Name</th>
                <th className="text-left p-3">Email</th>
                <th className="text-left p-3">Phone</th>
                <th className="text-left p-3">Industry</th>
                <th className="text-left p-3">State</th>
                <th className="text-left p-3">Website</th>
                <th className="text-left p-3">Status</th>
                <th className="text-left p-3">Assignment</th>
                <th className="text-left p-3">Created</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((lead) => (
                <tr key={lead.id} className="border-t">
                  <td className="p-3">{lead.name ?? '-'}</td>
                  <td className="p-3">{lead.email ?? '-'}</td>
                  <td className="p-3">{lead.phone ?? '-'}</td>
                  <td className="p-3">{lead.industry ?? '-'}</td>
                  <td className="p-3">{lead.state ?? '-'}</td>
                  <td className="p-3">
                    {lead.website ? (
                      <a
                        className="text-blue-600 underline"
                        href={lead.website.startsWith('http') ? lead.website : `https://${lead.website}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {lead.website}
                      </a>
                    ) : (
                      '-'
                    )}
                  </td>
                  <td className="p-3">
                    <StatusChip status={lead.status as any} />
                  </td>
                  <td className="p-3">
                    {lead.assigned_to ? 'Assigned' : 'Available (pool)'}
                  </td>
                  <td className="p-3">
                    {lead.created_at ? new Date(lead.created_at).toLocaleString() : '-'}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={9} className="p-6 text-center text-gray-500">
                    No leads found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        )}
      </div>

      <div className="flex gap-2 justify-end">
        <button
          className="px-3 py-2 rounded border disabled:opacity-50"
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page <= 1 || loading}
        >
          Prev
        </button>
        <button
          className="px-3 py-2 rounded border disabled:opacity-50"
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page >= totalPages || loading}
        >
          Next
        </button>
      </div>
    </div>
  );
}

function PoolFilters({
  value,
  onChange,
}: {
  value: {
    search: string;
    status: string;
    scope: 'POOL' | 'ALL';
    industry: string;
    state: string;
  };
  onChange: (v: any) => void;
}) {
  const set = (k: keyof typeof value, v: any) => onChange({ ...value, [k]: v });

  const STATUS_OPTIONS = [
    'ALL',
    'NEW',
    'PENDING',
    'CONTACTED',
    'APPOINTMENT',
    'WON',
    'LOST',
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-3 p-3 bg-white rounded-xl border">
      <input
        className="border rounded-lg px-3 py-2"
        placeholder="Search: name, email, phone, website..."
        value={value.search}
        onChange={(e) => set('search', e.target.value)}
      />

      <select
        className="border rounded-lg px-3 py-2"
        value={value.status}
        onChange={(e) => set('status', e.target.value)}
      >
        {STATUS_OPTIONS.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>

      <select
        className="border rounded-lg px-3 py-2"
        value={value.scope}
        onChange={(e) => set('scope', e.target.value as any)}
      >
        <option value="POOL">Pool (unassigned)</option>
        <option value="ALL">All</option>
      </select>

      <input
        className="border rounded-lg px-3 py-2"
        placeholder="Industry"
        value={value.industry}
        onChange={(e) => set('industry', e.target.value)}
      />

      <input
        className="border rounded-lg px-3 py-2"
        placeholder="State (e.g. MO, NY)"
        value={value.state}
        onChange={(e) => set('state', e.target.value)}
      />
    </div>
  );
}

function Uploader({ onDone }: { onDone: () => Promise<void> | void }) {
  const [busy, setBusy] = useState(false);
  const [rows, setRows] = useState<CSVRow[]>([]);

  const onFile = (f: File) => {
    setBusy(true);
    Papa.parse<CSVRow>(f, {
      header: true,
      skipEmptyLines: true,
      complete: (res) => {
        setRows(res.data || []);
        setBusy(false);
      },
      error: (err) => {
        alert(`CSV parse error: ${err.message}`);
        setBusy(false);
      },
    });
  };

  const insert = async () => {
    if (rows.length === 0) return;
    setBusy(true);

    const payload = rows
      .map((r) => ({
        name: (r.name || '').trim() || null,
        email: (r.email || '').trim() || null,
        phone: (r.phone || '').trim() || null,
        industry: (r.industry || '').trim() || null,
        state: (r.state || '').trim() || null,
        website: (r.website || '').trim() || null,
        status: (r.status || 'NEW').trim().toUpperCase(),
        notes: (r.notes || '').trim() || null,
        assigned_to: null,
        assigned_at: null,
      }))
      .filter((x) => x.email || x.phone || x.name);

    try {
      const { error } = await supabase.from('leads').insert(payload);
      if (error) throw error;
      alert(`Inserted ${payload.length} leads into pool`);
      setRows([]);
      await onDone();
    } catch (e: any) {
      alert(e?.message ?? 'Insert error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="font-medium">Upload CSV to Lead Pool</div>
        <a
          className="text-sm text-blue-600 underline"
          href="data:text/csv;charset=utf-8,name,email,phone,industry,state,website,status,notes"
          download="lead_template.csv"
        >
          Download CSV template
        </a>
      </div>

      <input
        type="file"
        accept=".csv,text/csv"
        onChange={(e) => {
          if (e.target.files?.[0]) onFile(e.target.files[0]);
        }}
        disabled={busy}
      />

      {rows.length > 0 && (
        <div className="text-sm text-gray-700">
          Parsed rows: <b>{rows.length}</b>
        </div>
      )}

      <div>
        <button
          className="px-3 py-2 rounded bg-emerald-600 text-white disabled:opacity-50"
          onClick={insert}
          disabled={busy || rows.length === 0}
        >
          {busy ? 'Importing…' : 'Import to pool'}
        </button>
      </div>

      <div className="text-xs text-gray-500">
        Expected columns: <code>name,email,phone,industry,state,website,status,notes</code>.  
        Leads are imported as <b>unassigned</b> (pool).
      </div>
    </div>
  );
}
