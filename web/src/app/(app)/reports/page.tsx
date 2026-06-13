"use client";

import { Wallet, Users, Layers, Target } from "lucide-react";
import { Card, PageHeader, Avatar } from "@/components/ui";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { useStore } from "@/lib/store";
import { formatINR } from "@/lib/utils";

export default function ReportsPage() {
  const { employees, leads, deals } = useStore();
  const team = employees.filter((e) => e.role !== "Super Admin");
  const maxLeads = Math.max(...team.map((e) => e.leads), 1);

  const totalRevenue = deals
    .filter((d) => d.status === "Won")
    .reduce((s, d) => s + d.amount, 0);
  const pipelineValue = leads.reduce((s, l) => s + l.budget, 0);
  const qualifiedLeads = leads.filter((l) => l.stage === "Qualified").length;

  return (
    <>
      <PageHeader
        title="Reports & Analytics"
        subtitle="Owner dashboard — revenue, pipeline, and team performance."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Closed Revenue" value={formatINR(totalRevenue)} icon={Wallet} tint="brand" />
        <KpiCard label="Total Leads" value={String(leads.length)} icon={Users} tint="sky" />
        <KpiCard label="Pipeline Value" value={formatINR(pipelineValue)} icon={Layers} tint="amber" />
        <KpiCard label="Qualified Leads" value={String(qualifiedLeads)} icon={Target} tint="emerald" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h2 className="text-base font-semibold text-slate-900">Revenue Trend</h2>
          <p className="mb-2 text-sm text-slate-500">Last 8 months (₹ lakh)</p>
          <RevenueChart />
        </Card>

        <Card className="p-5">
          <h2 className="text-base font-semibold text-slate-900">Employee Workload</h2>
          <p className="text-sm text-slate-500">Leads assigned</p>
          <div className="mt-5 space-y-4">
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
