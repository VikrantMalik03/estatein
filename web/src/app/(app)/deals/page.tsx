"use client";

import { useState } from "react";
import { Wallet, TrendingUp, Trophy, XCircle, Plus, Pencil, Trash2 } from "lucide-react";
import { Card, Badge, Avatar, PageHeader, Button, ConfirmModal } from "@/components/ui";
import { KpiCard } from "@/components/dashboard/kpi-card";
import { dealStatusStyles } from "@/lib/status";
import { useStore } from "@/lib/store";
import { formatINR, formatDate } from "@/lib/utils";
import type { Deal } from "@/lib/data";

export default function DealsPage() {
  const { deals, openModal, deleteDeal } = useStore();
  const [confirming, setConfirming] = useState<Deal | null>(null);
  const won = deals.filter((d) => d.status === "Won");
  const revenue = won.reduce((s, d) => s + d.amount, 0);
  const brokerage = won.reduce((s, d) => s + d.brokerage, 0);
  const winRate = deals.length ? Math.round((won.length / deals.length) * 100) : 0;

  return (
    <>
      <PageHeader
        title="Deals"
        subtitle="Track every closure — won, lost, and the revenue behind it."
        actions={
          <Button onClick={() => openModal("deal")}>
            <Plus className="h-4 w-4" />
            Add Deal
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard label="Closed Revenue" value={formatINR(revenue)} icon={Wallet} tint="brand" />
        <KpiCard label="Brokerage Earned" value={formatINR(brokerage)} icon={TrendingUp} tint="emerald" />
        <KpiCard label="Deals Won" value={String(won.length)} icon={Trophy} tint="amber" />
        <KpiCard label="Win Rate" value={`${winRate}%`} icon={XCircle} tint="sky" />
      </div>

      <Card className="mt-4 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400">
                <th className="px-5 py-3 font-medium">Deal</th>
                <th className="px-5 py-3 font-medium">Client</th>
                <th className="px-5 py-3 font-medium">Property</th>
                <th className="px-5 py-3 font-medium">Amount</th>
                <th className="px-5 py-3 font-medium">Brokerage</th>
                <th className="px-5 py-3 font-medium">Agent</th>
                <th className="px-5 py-3 font-medium">Closing</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {deals.map((d) => (
                <tr key={d.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5 font-medium text-slate-500">{d.id}</td>
                  <td className="px-5 py-3.5 font-medium text-slate-900">{d.client}</td>
                  <td className="px-5 py-3.5 text-slate-600">{d.property}</td>
                  <td className="px-5 py-3.5 font-medium text-slate-900">
                    {d.amount > 0 ? formatINR(d.amount) : "—"}
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">
                    {d.brokerage > 0 ? formatINR(d.brokerage) : "—"}
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <Avatar name={d.employee} className="h-6 w-6 text-[10px]" />
                      <span className="text-slate-600">{d.employee}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5 text-slate-500">{formatDate(d.closingDate)}</td>
                  <td className="px-5 py-3.5">
                    <Badge className={dealStatusStyles[d.status]}>
                      {d.status}
                      {d.lostReason ? ` · ${d.lostReason}` : ""}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => openModal("deal", d)}
                        className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        aria-label="Edit deal"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setConfirming(d)}
                        className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        aria-label="Delete deal"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {confirming && (
        <ConfirmModal
          title="Delete deal?"
          message={`This permanently removes the deal with "${confirming.client}".`}
          onConfirm={() => { deleteDeal(confirming.id); setConfirming(null); }}
          onClose={() => setConfirming(null)}
        />
      )}
    </>
  );
}
