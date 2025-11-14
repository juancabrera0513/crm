// src/lib/leadAssignments.ts
import { supabase } from './supabaseClient';
import type { Lead } from '../types';

export async function refreshExpiredLeads() {
  const { error } = await supabase.rpc('unassign_expired_leads');
  if (error) console.error('unassign_expired_leads RPC error', error);
}

export async function assignLeadsToMe(leadIds: string[]) {
  const { data, error } = await supabase.rpc('assign_leads_to_self', {
    lead_ids: leadIds,
  });
  if (error) throw error;
  return data as { assigned: number; remaining: number };
}

export type LeadsQuery = {
  search?: string;
  status?: string; // 'ALL' | LeadStatus
  scope?: 'POOL' | 'MINE' | 'ALL';
  agentId?: string; // admin
  industry?: string;
  state?: string;   // nuevo filtro
};

export async function fetchLeads(
  q: LeadsQuery,
  { from = 0, to = 49 }: { from?: number; to?: number } = {}
): Promise<{ rows: Lead[]; count: number | null }> {
  await refreshExpiredLeads();

  let query = supabase.from('leads').select('*', { count: 'exact' });

  // Scope
  if (q.scope === 'POOL') {
    query = query.is('assigned_to', null);
  } else if (q.scope === 'MINE') {
    const { data: userRes } = await supabase.auth.getUser();
    const uid = userRes?.user?.id;
    if (!uid) throw new Error('Not authenticated');
    query = query.eq('assigned_to', uid);
  } else {
    // 'ALL' para admin: RLS permite si es admin
  }

  // Status
  if (q.status && q.status !== 'ALL') {
    query = query.eq('status', q.status);
  }

  // Search
  if (q.search) {
    const like = `%${q.search}%`;
    query = query.or(
      `name.ilike.${like},email.ilike.${like},phone.ilike.${like},website.ilike.${like}`
    );
  }

  // Industry
  if (q.industry) {
    query = query.ilike('industry', `%${q.industry}%`);
  }

  // State
  if (q.state) {
    // Permitimos tanto código de estado exacto como búsqueda parcial
    // Si pasas 'MO' exacto, conviene usar eq:
    // Para flexibilidad, usamos ilike:
    query = query.ilike('state', `%${q.state}%`);
  }

  // Admin: filtrar por agente específico
  if (q.agentId) {
    query = query.eq('assigned_to', q.agentId);
  }

  query = query.order('created_at', { ascending: false }).range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;
  return { rows: (data as Lead[]) || [], count: count ?? null };
}
