// src/pages/Agents.tsx
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import type { AgentStats } from '../types';

export default function AgentsPage() {
  const [rows, setRows] = useState<AgentStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const { data, error } = await supabase
          .from('agent_assignment_stats')
          .select('*')
          .order('agent_name', { ascending: true });
        if (error) throw error;
        setRows((data as AgentStats[]) || []);
      } catch (e: any) {
        alert(e?.message ?? 'Error loading stats');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="container mx-auto p-4 space-y-4">
      <h1 className="text-2xl font-semibold">Agent Assignment Stats</h1>
      {loading ? (
        <div className="p-6 text-center">Loading...</div>
      ) : (
        <div className="overflow-x-auto bg-white rounded-xl shadow">
          <table className="min-w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left p-3">Agent</th>
                <th className="text-left p-3">Assigned (current)</th>
                <th className="text-left p-3">Abandoned (total)</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.agent_id} className="border-t">
                  <td className="p-3">{r.agent_name ?? r.agent_id}</td>
                  <td className="p-3">{r.current_assigned}</td>
                  <td className="p-3">{r.abandoned_total}</td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={3} className="p-6 text-center text-gray-500">
                    No data
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
    