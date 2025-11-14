// src/components/LeadStatusCell.tsx
import React from "react";
import { supabase } from "../lib/supabaseClient";

type Props = {
  leadId: string;
  value: string | null;
  isAdmin: boolean;
  onChanged?: () => void;
};

// Opciones de estado (ajusta si en tu DB hay otras)
const STATUSES = [
  "NEW",
  "PENDING",
  "CONTACTED",
  "QUALIFIED",
  "FOLLOW_UP",
  "DO_NOT_CONTACT",
];

export default function LeadStatusCell({ leadId, value, isAdmin, onChanged }: Props) {
  const [v, setV] = React.useState<string>(value || "NEW");
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => setV(value || "NEW"), [value]);

  const save = async (next: string) => {
    try {
      setSaving(true);
      setV(next);
      const { error } = await supabase
        .from("leads")
        .update({ status: next })
        .eq("id", leadId);
      if (error) throw error;
      onChanged?.();
    } catch (e) {
      // Revertir si falla
      setV(value || "NEW");
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    // ancho fijo para que NO empuje la columna de acciones
    <div className="w-[128px]">
      <select
        className="w-full text-sm px-2 py-1.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-slate-300"
        value={v}
        onChange={(e) => save(e.target.value)}
        disabled={saving || (!isAdmin && false)} // si quieres solo admin editable, cambia a (!isAdmin)
      >
        {STATUSES.map((s) => (
          <option key={s} value={s}>
            {s.replaceAll("_", " ")}
          </option>
        ))}
      </select>
    </div>
  );
}
