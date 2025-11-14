// src/components/BulkActions.tsx
import React from 'react';
import { assignLeadsToMe } from '../lib/leadAssignments';

type Props = {
  selectedIds: string[];
  onAssigned?: (result: { assigned: number; remaining: number }) => void;
  disabled?: boolean;
};

export default function BulkActions({
  selectedIds,
  onAssigned,
  disabled,
}: Props) {
  const [loading, setLoading] = React.useState(false);
  const canAssign = selectedIds.length > 0 && !disabled;

  const handleAssignToMe = async () => {
    try {
      setLoading(true);
      const res = await assignLeadsToMe(selectedIds);
      onAssigned?.(res);
    } catch (e: any) {
      alert(e?.message ?? 'Error assigning leads');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <button
        className="px-3 py-2 rounded bg-emerald-600 text-white disabled:opacity-50"
        onClick={handleAssignToMe}
        disabled={!canAssign || loading}
        title="Assign selected leads to me (DB enforces max 20 active)"
      >
        {loading ? 'Assigning...' : 'Assign to me'}
      </button>
    </div>
  );
}
