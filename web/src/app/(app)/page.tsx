"use client";

import Link from "next/link";
import { Armchair, Users, Building2, Send, ArrowRight, MapPin } from "lucide-react";
import { Card, Badge, Avatar, PageHeader } from "@/components/ui";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { PIPELINE_STAGES } from "@/lib/data";
import { stageStyles, proposalStatusStyles } from "@/lib/status";
import { formatINR } from "@/lib/utils";
import { useStore } from "@/lib/store";

export default function DashboardPage() {
  const { leads, properties } = useStore();

  const totalSeats = properties.reduce((s, p) => s + p.totalSeats, 0);
  const occupiedSeats = properties.reduce((s, p) => s + p.occupiedSeats, 0);
  const vacantSeats = totalSeats - occupiedSeats;
  const occupancy = totalSeats ? Math.round((occupiedSeats / totalSeats) * 100) : 0;

  const activeEnquiries = leads.filter(
    (l) => l.stage !== "Closed Won" && l.stage !== "Closed Lost"
  ).length;
  const proposalsSent = leads.filter((l) => l.proposalStatus === "Sent").length;

  const stageCounts = PIPELINE_STAGES.map((stage) => ({
    stage,
    count: leads.filter((l) => l.stage === stage).length,
  }));
  const maxStage = Math.max(...stageCounts.map((s) => s.count), 1);

  const recentLeads = leads.slice(0, 5);

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Your coworking inventory and client enquiries at a glance."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Total Seats" value={String(totalSeats)} icon={Building2} tint="brand" />
        <KpiCard label="Vacant Seats" value={String(vacantSeats)} icon={Armchair} tint="emerald" />
        <KpiCard label="Occupancy" value={`${occupancy}%`} icon={Users} tint="sky" />
        <KpiCard label="Proposals Sent" value={String(proposalsSent)} icon={Send} tint="amber" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h2 className="text-base font-semibold text-slate-900">Inventory by Location</h2>
          <p className="text-sm text-slate-500">Seat occupancy across your spaces</p>
          <div className="mt-5 space-y-4">
            {properties.length === 0 && (
              <p className="py-6 text-center text-sm text-slate-400">No spaces yet.</p>
            )}
            {properties.map((p) => {
              const pct = p.totalSeats ? Math.round((p.occupiedSeats / p.totalSeats) * 100) : 0;
              return (
                <div key={p.id}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" /> {p.name}, {p.city}
                    </span>
                    <span className="font-semibold text-slate-900">
                      {p.vacantSeats} free <span className="font-normal text-slate-400">/ {p.totalSeats}</span>
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-base font-semibold text-slate-900">Lead Pipeline</h2>
          <p className="text-sm text-slate-500">{activeEnquiries} active enquiries</p>
          <div className="mt-5 space-y-4">
            {stageCounts.map(({ stage, count }) => (
              <div key={stage}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="text-slate-600">{stage}</span>
                  <span className="font-semibold text-slate-900">{count}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-brand-500 transition-all" style={{ width: `${(count / maxStage) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4">
        <Card>
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-900">Recent Enquiries</h2>
            <Link href="/leads" className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentLeads.length === 0 && (
              <p className="px-5 py-8 text-center text-sm text-slate-400">No enquiries yet.</p>
            )}
            {recentLeads.map((lead) => (
              <div key={lead.id} className="flex items-center gap-4 px-5 py-3.5">
                <Avatar name={lead.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900">{lead.name}</p>
                  <p className="truncate text-xs text-slate-500">
                    {lead.seatsRequired} seats · {lead.preferredLocation || "—"}
                  </p>
                </div>
                {lead.budget > 0 && (
                  <span className="hidden text-sm font-medium text-slate-700 sm:block">
                    {formatINR(lead.budget)}/mo
                  </span>
                )}
                <Badge className={proposalStatusStyles[lead.proposalStatus]}>{lead.proposalStatus}</Badge>
                <Badge className={stageStyles[lead.stage]}>{lead.stage}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
