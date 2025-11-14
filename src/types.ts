// src/types.ts
export type LeadStatus =
  | 'NEW'
  | 'PENDING'
  | 'CONTACTED'
  | 'APPOINTMENT'
  | 'WON'
  | 'LOST';

export type Lead = {
  id: string;
  created_at?: string | null;

  // Datos del negocio
  name?: string | null;
  notes?: string | null;
  status?: LeadStatus;

  // Campos separados
  email?: string | null;
  phone?: string | null;
  industry?: string | null;
  website?: string | null;

  // Ubicación
  state?: string | null; // e.g. 'NY', 'MO'

  // Asignación/seguimiento
  assigned_to?: string | null;
  assigned_at?: string | null;
  last_interaction_at?: string | null;
  abandoned_count?: number | null;
};

export type Profile = {
  user_id: string;
  email?: string | null;
  name?: string | null;
  role: 'admin' | 'agent';
};

export type AgentStats = {
  agent_id: string;
  agent_name: string | null;
  current_assigned: number;
  abandoned_total: number;
};
