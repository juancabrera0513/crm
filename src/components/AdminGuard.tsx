// src/components/AdminGuard.tsx
import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      const role = (data?.user?.user_metadata?.role as string) || "agent";
      setIsAdmin(role === "admin" || role === "owner" || role === "manager");
      setReady(true);
    })();
  }, []);

  if (!ready) return <div className="p-4 text-slate-600">Loading…</div>;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}
