// src/components/Header.tsx
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

type Role = "admin" | "agent" | null;

export default function Header() {
  const [displayName, setDisplayName] = React.useState<string>("");
  const [role, setRole] = React.useState<Role>(null);
  const loc = useLocation();

  React.useEffect(() => {
    let unsub: (() => void) | undefined;

    (async () => {
      // Nombre a mostrar
      const { data: u } = await supabase.auth.getUser();
      const user = u?.user;
      const name =
        (user?.user_metadata as any)?.full_name ||
        (user?.user_metadata as any)?.name ||
        user?.email?.split("@")[0] ||
        "User";
      setDisplayName(String(name));

      // Rol desde la tabla profiles (igual que tus guards)
      const uid = user?.id;
      if (!uid) {
        setRole("agent");
      } else {
        const { data, error } = await supabase
          .from("profiles")
          .select("role")
          .eq("user_id", uid)
          .maybeSingle();
        const r = (error ? "agent" : (data as any)?.role) as Role;
        setRole(r === "admin" ? "admin" : "agent");
      }

      // Reaccionar a cambios de sesión
      const { data: sub } = supabase.auth.onAuthStateChange(async (_evt, session) => {
        const nu = session?.user;
        const nname =
          (nu?.user_metadata as any)?.full_name ||
          (nu?.user_metadata as any)?.name ||
          nu?.email?.split("@")[0] ||
          "User";
        setDisplayName(String(nname));

        const nuid = nu?.id;
        if (!nuid) {
          setRole("agent");
        } else {
          const { data, error } = await supabase
            .from("profiles")
            .select("role")
            .eq("user_id", nuid)
            .maybeSingle();
          const rr = (error ? "agent" : (data as any)?.role) as Role;
          setRole(rr === "admin" ? "admin" : "agent");
        }
      });
      unsub = () => sub?.subscription?.unsubscribe?.();
    })();

    return () => {
      if (unsub) unsub();
    };
  }, []);

  const isAdmin = role === "admin";

  const NavLink = ({ to, label }: { to: string; label: string }) => {
    const active = loc.pathname === to || loc.pathname.startsWith(`${to}/`);
    return (
      <Link
        to={to}
        className={`px-3 py-2 rounded-lg text-sm whitespace-nowrap ${
          active ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100"
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <header className="w-full border-b bg-white sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
        {/* Brand + nav */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="font-extrabold tracking-tight">Domi CRM</div>
          <nav className="flex items-center gap-1 overflow-x-auto">
            <NavLink to="/dashboard" label="Dashboard" />
            <NavLink to="/leads" label="Leads" />
            {isAdmin && (
              <>
                <NavLink to="/admin" label="Overview" />
                <NavLink to="/admin/leads" label="Lead Pool & Upload" />
                <NavLink to="/agents" label="Agent Stats" />
              </>
            )}
          </nav>
        </div>

        {/* User */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 hidden sm:inline">
            {displayName} · {role ?? "agent"}
          </span>
          <button
            className="px-3 py-2 rounded-lg text-sm border hover:bg-slate-50"
            onClick={async () => {
              await supabase.auth.signOut();
              window.location.href = "/login";
            }}
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
