"use client";

import { useState } from "react";
import { Plus, MapPin, Maximize, Car, Building2, SlidersHorizontal, Users, Pencil, Trash2 } from "lucide-react";
import { Card, Badge, Avatar, PageHeader, Button, Select, Modal, ConfirmModal } from "@/components/ui";
import { propertyStatusStyles, stageStyles } from "@/lib/status";
import { useStore } from "@/lib/store";
import { formatINR, cn } from "@/lib/utils";
import type { Property } from "@/lib/data";

const TYPES = ["All", "Office", "Apartment", "Villa", "Retail", "Warehouse"];
const STATUSES = ["All", "Available", "Reserved", "Sold", "Leased"];

export default function PropertiesPage() {
  const { properties, leads, openModal, deleteProperty } = useStore();
  const [showFilters, setShowFilters] = useState(false);
  const [type, setType] = useState("All");
  const [status, setStatus] = useState("All");
  const [matchFor, setMatchFor] = useState<Property | null>(null);
  const [confirming, setConfirming] = useState<Property | null>(null);

  const filtered = properties.filter(
    (p) =>
      (type === "All" || p.type === type) &&
      (status === "All" || p.status === status)
  );

  const matches = matchFor
    ? leads.filter(
        (l) =>
          l.propertyType === matchFor.type &&
          (l.location.toLowerCase().includes(matchFor.area.toLowerCase()) ||
            l.location.toLowerCase().includes(matchFor.city.toLowerCase()))
      )
    : [];

  return (
    <>
      <PageHeader
        title="Property Inventory"
        subtitle="Your centralized, matchable property database."
        actions={
          <>
            <Button variant="secondary" onClick={() => setShowFilters((v) => !v)}>
              <SlidersHorizontal className="h-4 w-4" />
              Filter
            </Button>
            <Button onClick={() => openModal("property")}>
              <Plus className="h-4 w-4" />
              Add Property
            </Button>
          </>
        }
      />

      {showFilters && (
        <Card className="mb-4 flex flex-wrap items-end gap-4 p-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-500">Type</span>
            <Select value={type} onChange={(e) => setType(e.target.value)} className="w-40">
              {TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </Select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-500">Status</span>
            <Select value={status} onChange={(e) => setStatus(e.target.value)} className="w-40">
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </Select>
          </label>
          <Button
            variant="ghost"
            onClick={() => {
              setType("All");
              setStatus("All");
            }}
          >
            Clear
          </Button>
          <span className="ml-auto self-center text-sm text-slate-400">
            {filtered.length} of {properties.length} properties
          </span>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((p) => (
          <Card key={p.id} className="overflow-hidden transition-shadow hover:shadow-md">
            <div className={cn("relative flex h-36 items-center justify-center bg-gradient-to-br", p.image)}>
              <Building2 className="h-10 w-10 text-white/70" />
              <Badge className={cn("absolute right-3 top-3 ring-1 ring-white/40", propertyStatusStyles[p.status])}>
                {p.status}
              </Badge>
              <span className="absolute left-3 top-3 rounded-md bg-black/25 px-2 py-0.5 text-xs font-medium text-white backdrop-blur">
                {p.type}
              </span>
            </div>

            <div className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h3 className="truncate text-sm font-semibold text-slate-900">{p.name}</h3>
                  <p className="text-xs text-slate-500">{p.builder}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    onClick={() => openModal("property", p)}
                    className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                    aria-label="Edit property"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => setConfirming(p)}
                    className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    aria-label="Delete property"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-2 flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5" />
                {p.area}, {p.city}
              </div>

              <div className="mt-3 flex items-center gap-4 border-t border-slate-100 pt-3 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <Maximize className="h-3.5 w-3.5 text-slate-400" />
                  {p.carpetArea.toLocaleString("en-IN")} sqft
                </span>
                <span className="inline-flex items-center gap-1">
                  <Car className="h-3.5 w-3.5 text-slate-400" />
                  {p.parking}
                </span>
                <span className="truncate">{p.furnishing}</span>
              </div>

              <div className="mt-3 flex items-end justify-between">
                <div>
                  <p className="text-base font-semibold text-slate-900">{formatINR(p.price)}</p>
                  <p className="text-xs text-slate-400">
                    {p.priceType === "Lease" ? "per year" : "sale price"}
                  </p>
                </div>
                <Button variant="secondary" className="px-3 py-1.5 text-xs" onClick={() => setMatchFor(p)}>
                  Match leads
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {matchFor && (
        <Modal
          title="Matching Leads"
          subtitle={`${matchFor.name} · ${matchFor.area}, ${matchFor.city}`}
          onClose={() => setMatchFor(null)}
          footer={<Button variant="secondary" onClick={() => setMatchFor(null)}>Close</Button>}
        >
          {matches.length === 0 ? (
            <div className="py-8 text-center">
              <Users className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-2 text-sm text-slate-500">
                No leads currently match this {matchFor.type.toLowerCase()} in {matchFor.area}.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {matches.map((l) => (
                <div key={l.id} className="flex items-center gap-3 rounded-lg border border-slate-100 p-3">
                  <Avatar name={l.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">{l.name}</p>
                    <p className="truncate text-xs text-slate-500">
                      {l.area} · {formatINR(l.budget)} · {l.purpose}
                    </p>
                  </div>
                  <Badge className={stageStyles[l.stage]}>{l.stage}</Badge>
                </div>
              ))}
            </div>
          )}
        </Modal>
      )}

      {confirming && (
        <ConfirmModal
          title="Delete property?"
          message={`This permanently removes "${confirming.name}" from the inventory.`}
          onConfirm={() => { deleteProperty(confirming.id); setConfirming(null); }}
          onClose={() => setConfirming(null)}
        />
      )}
    </>
  );
}
