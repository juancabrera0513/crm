// src/components/LeadFilters.tsx
import React from 'react';

type Props = {
  value: {
    search: string;
    status: string; // 'ALL' | LeadStatus
    scope: 'POOL' | 'MINE' | 'ALL';
    industry: string;
    state: string; // nuevo
  };
  onChange: (v: Props['value']) => void;
  isAdmin?: boolean;
};

const STATUS_OPTIONS = [
  'ALL',
  'NEW',
  'PENDING',
  'CONTACTED',
  'APPOINTMENT',
  'WON',
  'LOST',
];

export default function LeadFilters({ value, onChange, isAdmin }: Props) {
  const set = <K extends keyof Props['value']>(k: K, v: Props['value'][K]) =>
    onChange({ ...value, [k]: v });

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-3 p-3 bg-white rounded-xl shadow">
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
        <option value="MINE">My leads</option>
        {isAdmin && <option value="ALL">All (admin)</option>}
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
