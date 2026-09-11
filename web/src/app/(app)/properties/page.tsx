"use client";

import { useState } from "react";
import { Plus, MapPin, Building2, SlidersHorizontal, Users, Pencil, Trash2, Armchair, Train, Phone } from "lucide-react";
import { Card, Badge, Avatar, PageHeader, Button, Select, Modal, ConfirmModal } from "@/components/ui";
import { propertyStatusStyles, stageStyles } from "@/lib/status";
import { useStore } from "@/lib/store";
import { formatINR } from "@/lib/utils";
import type { Property } from "@/lib/data";

const TYPES = ["All", "Coworking", "Managed Office", "Private Cabin", "Virtual Office"];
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
    ? leads.filter((l) => {
        if (l.seatsRequired > matchFor.vacantSeats) return false;
        const perSeat = l.budget && l.seatsRequired ? l.budget / l.seatsRequired : 0;
        if (perSeat && perSeat < matchFor.pricePerSeat) return false;
        return true;
      })
    : [];

  return (
    <>
      <PageHeader
        title="Inventory"
        subtitle="Your coworking spaces — seats, occupancy, and pricing."
        actions={
          <>
            <Button variant="secondary" onClick={() => setShowFilters((v) => !v)}>
              <SlidersHorizontal className="h-4 w-4" />
              Filter
            </Button>
            <Button onClick={() => openModal("property")}>
              <Plus className="h-4 w-4" />
              Add Space
            </Button>
          </>
        }
      />

      {showFilters && (
        <Card className="mb-4 flex flex-wrap items-end gap-4 p-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-medium text-slate-500">Type</span>
            <Select value={type} onChange={(e) => setType(e.target.value)} className="w-44">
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
          <Button variant="ghost" onClick={() => { setType("All"); setStatus("All"); }}>
            Clear
          </Button>
          <span className="ml-auto self-center text-sm text-slate-400">
            {filtered.length} of {properties.length} spaces
          </span>
        </Card>
      )}

      {filtered.length === 0 ? (
        <Card className="p-12 text-center text-sm text-slate-400">
          No spaces in the inventory yet. Click “Add Space” to add one.
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p) => {
            const occupancy = p.totalSeats ? Math.round((p.occupiedSeats / p.totalSeats) * 100) : 0;
            return (
              <Card key={p.id} className="overflow-hidden transition-shadow hover:shadow-md">
                <div className={`relative flex h-32 items-center justify-center bg-gradient-to-br ${p.image}`}>
                  <Building2 className="h-10 w-10 text-white/70" />
                  <Badge className={`absolute right-3 top-3 ring-1 ring-white/40 ${propertyStatusStyles[p.status]}`}>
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
                      <p className="flex items-center gap-1 text-xs text-slate-500">
                        <MapPin className="h-3.5 w-3.5" /> {p.sector}, {p.city}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button onClick={() => openModal("property", p)} className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="Edit space">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => setConfirming(p)} className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600" aria-label="Delete space">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Occupancy bar */}
                  <div className="mt-3">
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <Armchair className="h-3.5 w-3.5" /> {p.vacantSeats} of {p.totalSeats} seats free
                      </span>
                      <span className="font-medium text-slate-600">{occupancy}% full</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-brand-500" style={{ width: `${occupancy}%` }} />
                    </div>
                  </div>

                  {p.distanceFromMetro && (
                    <p className="mt-3 flex items-center gap-1 text-xs text-slate-500">
                      <Train className="h-3.5 w-3.5" /> {p.distanceFromMetro}
                    </p>
                  )}
                  {p.contactName && (
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                      <Phone className="h-3.5 w-3.5" /> {p.contactName} · {p.contactPhone}
                    </p>
                  )}

                  {p.amenities.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {p.amenities.slice(0, 4).map((a) => (
                        <span key={a} className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600">{a}</span>
                      ))}
                      {p.amenities.length > 4 && (
                        <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-500">+{p.amenities.length - 4}</span>
                      )}
                    </div>
                  )}

                  <div className="mt-3 flex items-end justify-between border-t border-slate-100 pt-3">
                    <div>
                      <p className="text-base font-semibold text-slate-900">
                        {formatINR(p.pricePerSeat)} <span className="text-xs font-normal text-slate-400">{p.priceNote}</span>
                      </p>
                      <p className="text-xs text-slate-400">per seat / month</p>
                    </div>
                    <Button variant="secondary" className="px-3 py-1.5 text-xs" onClick={() => setMatchFor(p)}>
                      Match enquiries
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {matchFor && (
        <Modal
          title="Matching Enquiries"
          subtitle={`${matchFor.name} · ${matchFor.vacantSeats} seats free`}
          onClose={() => setMatchFor(null)}
          footer={<Button variant="secondary" onClick={() => setMatchFor(null)}>Close</Button>}
        >
          {matches.length === 0 ? (
            <div className="py-8 text-center">
              <Users className="mx-auto h-8 w-8 text-slate-300" />
              <p className="mt-2 text-sm text-slate-500">
                No open enquiries currently fit this space.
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
                      {l.seatsRequired} seats · {l.budget ? `${formatINR(l.budget)}/mo` : "budget n/a"} · {l.preferredLocation || "—"}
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
          title="Delete space?"
          message={`This permanently removes "${confirming.name}" from the inventory.`}
          onConfirm={() => { deleteProperty(confirming.id); setConfirming(null); }}
          onClose={() => setConfirming(null)}
        />
      )}
    </>
  );
}
