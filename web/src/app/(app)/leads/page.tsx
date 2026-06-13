"use client";

import { useState } from "react";
import { Plus, Mail, Globe, PencilLine, AlertCircle, SlidersHorizontal, Pencil, Trash2 } from "lucide-react";
import { Card, Badge, Avatar, PageHeader, Button, Select, ConfirmModal } from "@/components/ui";
import { PIPELINE_STAGES, type Lead, type LeadStage } from "@/lib/data";
import { useStore } from "@/lib/store";
import { formatINR, cn } from "@/lib/utils";

const sourceIcon = { Email: Mail, Website: Globe, Manual: PencilLine };

function LeadCard({
  lead,
  onDragStart,
  onEdit,
  onDelete,
}: {
  lead: Lead;
  onDragStart: (id: string) => void;
  onEdit: (l: Lead) => void;
  onDelete: (l: Lead) => void;
}) {
  const SourceIcon = sourceIcon[lead.source];
  return (
    <Card
      draggable
      onDragStart={() => onDragStart(lead.id)}
      className="cursor-grab p-3.5 transition-shadow hover:shadow-md active:cursor-grabbing"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900">{lead.name}</p>
          <p className="truncate text-xs text-slate-500">
            {lead.propertyType} · {lead.location}
          </p>
        </div>
        <Badge className="bg-slate-100 text-slate-500">
          <SourceIcon className="h-3 w-3" />
          {lead.source}
        </Badge>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-900">{formatINR(lead.budget)}</span>
        <Badge className="bg-brand-50 text-brand-700">{lead.purpose}</Badge>
      </div>

      {lead.missingInfo && lead.missingInfo.length > 0 && (
        <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs text-amber-700">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Missing: {lead.missingInfo.join(", ")}</span>
        </div>
      )}

      <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-3">
        <Avatar name={lead.assignedTo} className="h-6 w-6 text-[10px]" />
        <span className="truncate text-xs text-slate-500">{lead.assignedTo}</span>
        <div className="ml-auto flex items-center gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(lead); }}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Edit lead"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(lead); }}
            className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
            aria-label="Delete lead"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </Card>
  );
}

export default function LeadsPage() {
  const { leads, moveLead, openModal, deleteLead } = useStore();
  const [dragId, setDragId] = useState<string | null>(null);
  const [overStage, setOverStage] = useState<LeadStage | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [purpose, setPurpose] = useState("All");
  const [source, setSource] = useState("All");
  const [confirming, setConfirming] = useState<Lead | null>(null);

  const filtered = leads.filter(
    (l) =>
      (purpose === "All" || l.purpose === purpose) &&
      (source === "All" || l.source === source)
  );

  const drop = (stage: LeadStage) => {
    if (dragId) moveLead(dragId, stage);
    setDragId(null);
    setOverStage(null);
  };

  return (
    <>
      <PageHeader
        title="Leads"
        subtitle="Drag a card between columns to move it through the pipeline."
        actions={
          <>
            <Button variant="secondary" onClick={() => setShowFilters((v) => !v)}>
              <SlidersHorizontal className="h-4 w-4" />
              Filter
            </Button>
            <Button onClick={() => openModal("lead")}>
              <Plus className="h-4 w-4" />
              New Lead
            </Button>
          </>
        }
      />

      {showFilters && (
        <Card className="mb-4 flex flex-wrap items-end gap-4 p-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-500">Purpose</span>
            <Select value={purpose} onChange={(e) => setPurpose(e.target.value)} className="w-40">
              <option>All</option>
              <option>Lease</option>
              <option>Purchase</option>
            </Select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-500">Source</span>
            <Select value={source} onChange={(e) => setSource(e.target.value)} className="w-40">
              <option>All</option>
              <option>Email</option>
              <option>Website</option>
              <option>Manual</option>
            </Select>
          </label>
          <Button
            variant="ghost"
            onClick={() => {
              setPurpose("All");
              setSource("All");
            }}
          >
            Clear
          </Button>
          <span className="ml-auto self-center text-sm text-slate-400">
            {filtered.length} of {leads.length} leads
          </span>
        </Card>
      )}

      <div className="flex gap-4 overflow-x-auto pb-4">
        {PIPELINE_STAGES.map((stage) => {
          const items = filtered.filter((l) => l.stage === stage);
          const total = items.reduce((s, l) => s + l.budget, 0);
          return (
            <div
              key={stage}
              className="w-72 shrink-0"
              onDragOver={(e) => {
                e.preventDefault();
                setOverStage(stage);
              }}
              onDrop={() => drop(stage)}
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-slate-700">{stage}</h3>
                  <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-600">
                    {items.length}
                  </span>
                </div>
                <span className="text-xs text-slate-400">{total > 0 ? formatINR(total) : "—"}</span>
              </div>
              <div
                className={cn(
                  "space-y-3 rounded-xl p-2.5 transition-colors",
                  overStage === stage && dragId
                    ? "bg-brand-100 ring-2 ring-brand-300"
                    : "bg-slate-100/60"
                )}
              >
                {items.length === 0 ? (
                  <p className="px-2 py-6 text-center text-xs text-slate-400">Drop here</p>
                ) : (
                  items.map((lead) => (
                    <LeadCard
                      key={lead.id}
                      lead={lead}
                      onDragStart={setDragId}
                      onEdit={(l) => openModal("lead", l)}
                      onDelete={(l) => setConfirming(l)}
                    />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {confirming && (
        <ConfirmModal
          title="Delete lead?"
          message={`This permanently removes "${confirming.name}" from the pipeline.`}
          onConfirm={() => { deleteLead(confirming.id); setConfirming(null); }}
          onClose={() => setConfirming(null)}
        />
      )}
    </>
  );
}
