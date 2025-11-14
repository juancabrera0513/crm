// src/pages/admin/Overview.tsx
import React from "react";
import Header from "../../components/Header";
import Sidebar from "../../components/Sidebar";
import AdminGuard from "../../components/AdminGuard";

export default function AdminOverview() {
  return (
    <AdminGuard>
      <div className="min-h-screen bg-slate-50">
        <Header />

        <div className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 md:grid-cols-[280px_1fr] gap-6">
          <Sidebar />

          <section className="rounded-2xl border bg-white p-4">
            <h1 className="text-lg font-bold mb-4">Admin Overview</h1>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Card label="Total Leads" value="—" />
              <Card label="Assigned Today" value="—" />
              <Card label="Contacted (24h)" value="—" />
            </div>

            <div className="mt-6 rounded-xl border p-4 text-sm text-slate-600">
              Add your admin KPIs and charts here.
            </div>
          </section>
        </div>
      </div>
    </AdminGuard>
  );
}

function Card({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border bg-white p-4">
      <div className="text-[11px] uppercase tracking-wide text-slate-500">{label}</div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  );
}
