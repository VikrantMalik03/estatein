"use client";

import Link from "next/link";
import { Wallet, Users, Timer, TrendingUp, ArrowRight } from "lucide-react";
import { Card, Badge, Avatar, PageHeader } from "@/components/ui";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { RevenueChart } from "@/components/dashboard/revenue-chart";
import { PIPELINE_STAGES, baseMetrics } from "@/lib/data";
import { stageStyles } from "@/lib/status";
import { formatINR } from "@/lib/utils";
import { useStore } from "@/lib/store";

export default function DashboardPage() {
  const { leads, employees, deals } = useStore();

  const stageCounts = PIPELINE_STAGES.map((stage) => ({
    stage,
    count: leads.filter((l) => l.stage === stage).length,
  }));
  const maxStage = Math.max(...stageCounts.map((s) => s.count), 1);

  const totalRevenue = deals
    .filter((d) => d.status === "Won")
    .reduce((s, d) => s + d.brokerage, 0);
  const pipelineValue = leads.reduce((s, l) => s + l.budget, 0);
  const wonDeals = deals.filter((d) => d.status === "Won").length;
  const conversionRate = leads.length
    ? Math.round((wonDeals / (leads.length + wonDeals)) * 100)
    : 0;

  const topPerformers = [...employees]
    .filter((e) => e.role !== "Super Admin")
    .sort((a, b) => b.deals - a.deals)
    .slice(0, 4);

  const recentLeads = leads.slice(0, 5);

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="Welcome back, Neha — here's what's happening today."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Total Brokerage Revenue" value={formatINR(totalRevenue)} delta={12} icon={Wallet} tint="brand" />
        <KpiCard label="Active Leads" value={String(leads.length)} delta={8} icon={Users} tint="sky" />
        <KpiCard label="Avg. Response Time" value={`${baseMetrics.avgResponseMins} min`} delta={-22} icon={Timer} tint="emerald" />
        <KpiCard label="Lead → Deal Conversion" value={`${conversionRate}%`} delta={5} icon={TrendingUp} tint="amber" />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Revenue Trend</h2>
              <p className="text-sm text-slate-500">Monthly brokerage revenue (₹ lakh)</p>
            </div>
            <Badge className="bg-emerald-100 text-emerald-700">+12% this month</Badge>
          </div>
          <RevenueChart />
        </Card>

        <Card className="p-5">
          <h2 className="text-base font-semibold text-slate-900">Lead Pipeline</h2>
          <p className="text-sm text-slate-500">
            Active leads · {formatINR(pipelineValue)} in play
          </p>
          <div className="mt-5 space-y-4">
            {stageCounts.map(({ stage, count }) => (
              <div key={stage}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="text-slate-600">{stage}</span>
                  <span className="font-semibold text-slate-900">{count}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-brand-500 transition-all"
                    style={{ width: `${(count / maxStage) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-900">Recent Leads</h2>
            <Link href="/leads" className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700">
              View all <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentLeads.map((lead) => (
              <div key={lead.id} className="flex items-center gap-4 px-5 py-3.5">
                <Avatar name={lead.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900">{lead.name}</p>
                  <p className="truncate text-xs text-slate-500">
                    {lead.propertyType} · {lead.location}
                  </p>
                </div>
                <span className="hidden text-sm font-medium text-slate-700 sm:block">
                  {formatINR(lead.budget)}
                </span>
                <Badge className={stageStyles[lead.stage]}>{lead.stage}</Badge>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-base font-semibold text-slate-900">Top Performers</h2>
          <p className="text-sm text-slate-500">By deals closed this month</p>
          <div className="mt-4 space-y-3">
            {topPerformers.map((e, i) => (
              <div key={e.id} className="flex items-center gap-3">
                <span className="w-4 text-sm font-semibold text-slate-400">{i + 1}</span>
                <Avatar name={e.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-900">{e.name}</p>
                  <p className="text-xs text-slate-500">{e.department}</p>
                </div>
                <span className="text-sm font-semibold text-slate-900">
                  {e.deals}
                  <span className="ml-1 text-xs font-normal text-slate-400">deals</span>
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
