"use client";

import { Building2, Armchair, Users, Send } from "lucide-react";
import { Card, PageHeader, Avatar } from "@/components/ui";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { useStore } from "@/lib/store";

const SOURCES = ["Website", "Email", "Manual"] as const;

export default function ReportsPage() {
  const { employees, leads, properties } = useStore();
  const team = employees.filter((e) => e.role !== "Super Admin");
  const maxLeads = Math.max(...team.map((e) => e.leads), 1);

  const totalSeats = properties.reduce((s, p) => s + p.totalSeats, 0);
  const vacantSeats = properties.reduce((s, p) => s + p.vacantSeats, 0);
  const proposalsSent = leads.filter((l) => l.proposalStatus === "Sent").length;

  const bySource = SOURCES.map((src) => ({
    src,
    count: leads.filter((l) => l.source === src).length,
  }));
  const maxSource = Math.max(...bySource.map((s) => s.count), 1);

  return (
    <>
      <PageHeader
        title="Reports & Analytics"
        subtitle="Owner dashboard — inventory, enquiries, and proposals."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Spaces" value={String(properties.length)} icon={Building2} tint="brand" />
        <KpiCard label="Total Seats" value={String(totalSeats)} icon={Users} tint="sky" />
        <KpiCard label="Vacant Seats" value={String(vacantSeats)} icon={Armchair} tint="amber" />
        <KpiCard label="Proposals Sent" value={String(proposalsSent)} icon={Send} tint="emerald" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="text-base font-semibold text-slate-900">Enquiries by Source</h2>
          <p className="text-sm text-slate-500">{leads.length} total enquiries</p>
          <div className="mt-5 space-y-4">
            {bySource.map(({ src, count }) => (
              <div key={src}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="text-slate-600">{src}</span>
                  <span className="font-semibold text-slate-900">{count}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-brand-500" style={{ width: `${(count / maxSource) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-base font-semibold text-slate-900">Team Workload</h2>
          <p className="text-sm text-slate-500">Enquiries assigned</p>
          <div className="mt-5 space-y-4">
            {team.length === 0 && (
              <p className="py-6 text-center text-sm text-slate-400">No team members yet.</p>
            )}
            {team.map((e) => (
              <div key={e.id}>
                <div className="mb-1.5 flex items-center gap-2 text-sm">
                  <Avatar name={e.name} className="h-6 w-6 text-[10px]" />
                  <span className="text-slate-600">{e.name}</span>
                  <span className="ml-auto font-semibold text-slate-900">{e.leads}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-brand-500" style={{ width: `${(e.leads / maxLeads) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
