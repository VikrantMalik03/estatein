"use client";

import { useState } from "react";
import { Plus, Mail, Globe, PencilLine, SlidersHorizontal, Pencil, Trash2, Phone, AlertCircle } from "lucide-react";
import { Card, Badge, Avatar, PageHeader, Button, Select, ConfirmModal } from "@/components/ui";
import { PIPELINE_STAGES, type Lead, type LeadStage } from "@/lib/data";
import { useStore } from "@/lib/store";
import { stageStyles, proposalStatusStyles } from "@/lib/status";
import { formatINR, formatDate, cn } from "@/lib/utils";

const sourceIcon = { Email: Mail, Website: Globe, Manual: PencilLine };
const ALL_STAGES: LeadStage[] = [...PIPELINE_STAGES, "Closed Won", "Closed Lost"];

export default function LeadsPage() {
  const { leads, moveLead, openModal, deleteLead } = useStore();
  const [showFilters, setShowFilters] = useState(false);
  const [source, setSource] = useState("All");
  const [stage, setStage] = useState("All");
  const [proposal, setProposal] = useState("All");
  const [confirming, setConfirming] = useState<Lead | null>(null);

  const filtered = leads.filter(
    (l) =>
      (source === "All" || l.source === source) &&
      (stage === "All" || l.stage === stage) &&
      (proposal === "All" || l.proposalStatus === proposal)
  );

  return (
    <>
      <PageHeader
        title="Leads"
        subtitle="Every client enquiry with full requirement details."
        actions={
          <>
            <Button variant="secondary" onClick={() => setShowFilters((v) => !v)}>
              <SlidersHorizontal className="h-4 w-4" />
              Filter
            </Button>
            <Button onClick={() => openModal("lead")}>
              <Plus className="h-4 w-4" />
              New Enquiry
            </Button>
          </>
        }
      />

      {showFilters && (
        <Card className="mb-4 flex flex-wrap items-end gap-4 p-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-500">Source</span>
            <Select value={source} onChange={(e) => setSource(e.target.value)} className="w-40">
              <option>All</option>
              <option>Email</option>
              <option>Website</option>
              <option>Manual</option>
            </Select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-500">Stage</span>
            <Select value={stage} onChange={(e) => setStage(e.target.value)} className="w-44">
              <option>All</option>
              {ALL_STAGES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </Select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-500">Proposal</span>
            <Select value={proposal} onChange={(e) => setProposal(e.target.value)} className="w-40">
              <option>All</option>
              <option>Sent</option>
              <option>Pending</option>
              <option>Failed</option>
              <option>Manual</option>
            </Select>
          </label>
          <Button
            variant="ghost"
            onClick={() => { setSource("All"); setStage("All"); setProposal("All"); }}
          >
            Clear
          </Button>
          <span className="ml-auto self-center text-sm text-slate-400">
            {filtered.length} of {leads.length} enquiries
          </span>
        </Card>
      )}

      {filtered.length === 0 ? (
        <Card className="p-12 text-center text-sm text-slate-400">
          No enquiries yet. New website enquiries appear here automatically.
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map((l) => {
            const SourceIcon = sourceIcon[l.source];
            return (
              <Card key={l.id} className="p-4 transition-shadow hover:shadow-md">
                <div className="flex flex-wrap items-start gap-4">
                  {/* Identity */}
                  <div className="flex min-w-[220px] flex-1 items-start gap-3">
                    <Avatar name={l.name} />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">{l.name}</p>
                      {l.company && <p className="truncate text-xs text-slate-500">{l.company}</p>}
                      <div className="mt-1 space-y-0.5">
                        {l.email && (
                          <p className="flex items-center gap-1.5 truncate text-xs text-slate-500">
                            <Mail className="h-3 w-3 shrink-0" /> {l.email}
                          </p>
                        )}
                        {l.mobile && (
                          <p className="flex items-center gap-1.5 truncate text-xs text-slate-500">
                            <Phone className="h-3 w-3 shrink-0" /> {l.mobile}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Requirement */}
                  <div className="min-w-[160px] text-xs text-slate-600">
                    <Detail label="Seats" value={String(l.seatsRequired)} />
                    <Detail label="Budget" value={l.budget ? `${formatINR(l.budget)}/mo` : "—"} />
                    <Detail label="Location" value={l.preferredLocation || "—"} />
                    <Detail label="Move-in" value={l.moveInTimeline || "—"} />
                  </div>

                  {/* Meta */}
                  <div className="min-w-[150px] text-xs text-slate-600">
                    <Detail label="Created" value={formatDate(l.createdAt)} />
                    <Detail label="Assigned" value={l.assignedTo || "Unassigned"} />
                    {l.proposedSpaces && l.proposedSpaces.length > 0 && (
                      <Detail label="Proposed" value={l.proposedSpaces.join(", ")} />
                    )}
                  </div>

                  {/* Badges + actions */}
                  <div className="flex flex-col items-end gap-2">
                    <Badge className="bg-slate-100 text-slate-500">
                      <SourceIcon className="h-3 w-3" /> {l.source}
                    </Badge>
                    <Badge className={proposalStatusStyles[l.proposalStatus]}>
                      Proposal: {l.proposalStatus}
                    </Badge>
                    <div className="flex items-center gap-1">
                      <Select
                        value={l.stage}
                        onChange={(e) => moveLead(l.id, e.target.value as LeadStage)}
                        className={cn("h-7 py-0 text-xs", stageStyles[l.stage])}
                      >
                        {ALL_STAGES.map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </Select>
                      <button
                        onClick={() => openModal("lead", l)}
                        className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        aria-label="Edit enquiry"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => setConfirming(l)}
                        className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        aria-label="Delete enquiry"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {l.message && (
                  <p className="mt-3 border-t border-slate-100 pt-3 text-xs text-slate-600">
                    <span className="font-medium text-slate-500">Message: </span>
                    {l.message}
                  </p>
                )}
                {l.missingInfo && l.missingInfo.length > 0 && (
                  <div className="mt-3 flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs text-amber-700">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    Missing: {l.missingInfo.join(", ")}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {confirming && (
        <ConfirmModal
          title="Delete enquiry?"
          message={`This permanently removes "${confirming.name}" from the pipeline.`}
          onConfirm={() => { deleteLead(confirming.id); setConfirming(null); }}
          onClose={() => setConfirming(null)}
        />
      )}
    </>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <p className="truncate">
      <span className="text-slate-400">{label}: </span>
      <span className="font-medium text-slate-700">{value}</span>
    </p>
  );
}
