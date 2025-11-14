// src/components/StatusChip.tsx
import React from 'react';
import type { LeadStatus } from '../types';

const styles: Record<
  LeadStatus,
  { bg: string; text: string; label: string }
> = {
  NEW: { bg: 'bg-gray-100', text: 'text-gray-700', label: 'NEW' },
  PENDING: { bg: 'bg-amber-100', text: 'text-amber-700', label: 'PENDING' },
  CONTACTED: { bg: 'bg-blue-100', text: 'text-blue-700', label: 'CONTACTED' },
  APPOINTMENT: { bg: 'bg-purple-100', text: 'text-purple-700', label: 'APPOINTMENT' },
  WON: { bg: 'bg-emerald-100', text: 'text-emerald-700', label: 'WON' },
  LOST: { bg: 'bg-rose-100', text: 'text-rose-700', label: 'LOST' },
};

export default function StatusChip({ status }: { status?: LeadStatus | null }) {
  const s = status ?? 'NEW';
  const st = styles[s];
  return (
    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs ${st.bg} ${st.text}`}>
      {st.label}
    </span>
  );
}
