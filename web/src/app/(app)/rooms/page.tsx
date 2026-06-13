"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Users,
  MapPin,
  Check,
  Clock,
  CalendarDays,
  AlertTriangle,
  Trash2,
} from "lucide-react";
import { Card, Avatar, PageHeader, Button, Modal, Field, Input, ConfirmModal } from "@/components/ui";
import { TODAY, type Booking } from "@/lib/data";
import { useStore } from "@/lib/store";
import { useAuthUser } from "@/lib/auth-context";
import { cn, formatDate, todayISO } from "@/lib/utils";

// ---- timeline config -------------------------------------------------------
const DAY_START = 8 * 60; // 08:00
const DAY_END = 19 * 60; // 19:00
const HOURS = Array.from({ length: (DAY_END - DAY_START) / 60 + 1 }, (_, i) => 8 + i);

const toMin = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};
const fmt = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  const ampm = h >= 12 ? "PM" : "AM";
  const hr = h % 12 === 0 ? 12 : h % 12;
  return `${hr}:${String(m).padStart(2, "0")} ${ampm}`;
};

const overlaps = (a: Booking, startMin: number, endMin: number) =>
  startMin < toMin(a.end) && endMin > toMin(a.start);

export default function RoomsPage() {
  const { conferenceRooms, bookings, addBooking, deleteBooking } = useStore();
  const authUser = useAuthUser();
  const [selectedRoomId, setSelectedRoomId] = useState("");
  const [cancelling, setCancelling] = useState<Booking | null>(null);
  // Anchor the calendar on the real current date. Start from a stable value so
  // server and client render the same markup, then switch to today after mount.
  const [today, setToday] = useState(TODAY);
  const [date, setDate] = useState(TODAY);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    const t = todayISO();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToday(t);
    setDate((d) => (d === TODAY ? t : d));
  }, []);

  const DAYS = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => {
        const d = new Date(today + "T00:00:00");
        d.setDate(d.getDate() + i);
        return d.toISOString().slice(0, 10);
      }),
    [today]
  );

  // Fall back to the first room until the user picks one (rooms load async).
  const roomId = selectedRoomId || conferenceRooms[0]?.id || "";
  const room = conferenceRooms.find((r) => r.id === roomId);

  const dayBookings = useMemo(
    () =>
      bookings
        .filter((b) => b.roomId === roomId && b.date === date && b.status === "Booked")
        .sort((a, b) => toMin(a.start) - toMin(b.start)),
    [bookings, roomId, date]
  );

  if (!room) {
    return (
      <>
        <PageHeader
          title="Conference Room Booking"
          subtitle="See availability and book a room — no more manual sign-up sheets."
        />
        <Card className="p-12 text-center text-sm text-slate-400">Loading rooms…</Card>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Conference Room Booking"
        subtitle="See availability and book a room — no more manual sign-up sheets."
        actions={
          <Button onClick={() => setShowForm(true)}>
            <Plus className="h-4 w-4" />
            New Booking
          </Button>
        }
      />

      {/* Room selector */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {conferenceRooms.map((r) => {
          const active = r.id === roomId;
          const busy = bookings.filter(
            (b) => b.roomId === r.id && b.date === date && b.status === "Booked"
          ).length;
          return (
            <button
              key={r.id}
              onClick={() => setSelectedRoomId(r.id)}
              className={cn(
                "rounded-xl border bg-white p-4 text-left transition-all",
                active ? "border-brand-500 ring-2 ring-brand-100" : "border-slate-200 hover:border-slate-300"
              )}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">{r.building}</h3>
                {active && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-brand-600 text-white">
                    <Check className="h-3 w-3" />
                  </span>
                )}
              </div>
              <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5" />
                {r.address}
              </p>
              <div className="mt-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-xs text-slate-600">
                  <Users className="h-3.5 w-3.5 text-slate-400" />
                  {r.capacity} seats
                </span>
                <span className="text-xs text-slate-400">{busy} booked today</span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Day timeline */}
        <Card className="lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">{room.building}</h2>
              <p className="text-sm text-slate-500">{formatDate(date)}</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {DAYS.map((d) => {
                const dd = new Date(d + "T00:00:00");
                const active = d === date;
                return (
                  <button
                    key={d}
                    onClick={() => setDate(d)}
                    className={cn(
                      "flex w-12 flex-col items-center rounded-lg border px-1 py-1.5 text-center transition-colors",
                      active ? "border-brand-500 bg-brand-50 text-brand-700" : "border-slate-200 text-slate-500 hover:bg-slate-50"
                    )}
                  >
                    <span className="text-[10px] uppercase">
                      {dd.toLocaleDateString("en-GB", { weekday: "short" })}
                    </span>
                    <span className="text-sm font-semibold">{dd.getDate()}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-5">
            <div className="relative" style={{ height: DAY_END - DAY_START }}>
              {HOURS.map((h) => (
                <div key={h} className="absolute left-0 right-0 flex items-center" style={{ top: h * 60 - DAY_START }}>
                  <span className="w-14 shrink-0 text-xs text-slate-400">
                    {h % 12 === 0 ? 12 : h % 12} {h >= 12 ? "PM" : "AM"}
                  </span>
                  <div className="h-px flex-1 bg-slate-100" />
                </div>
              ))}

              <div className="absolute inset-y-0 left-16 right-0">
                {dayBookings.length === 0 && (
                  <div className="flex h-full items-center justify-center">
                    <p className="text-sm text-slate-400">
                      Room is free all day — click New Booking to reserve it.
                    </p>
                  </div>
                )}
                {dayBookings.map((b) => {
                  const top = toMin(b.start) - DAY_START;
                  const height = toMin(b.end) - toMin(b.start);
                  return (
                    <div
                      key={b.id}
                      className="absolute left-0 right-2 overflow-hidden rounded-lg border border-brand-200 bg-brand-50 px-3 py-1.5"
                      style={{ top, height }}
                    >
                      <p className="truncate text-xs font-semibold text-brand-800">{b.title}</p>
                      <p className="truncate text-[11px] text-brand-600">
                        {fmt(b.start)}–{fmt(b.end)} · {b.employee}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Card>

        {/* Booking list for the day */}
        <Card className="p-5">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <CalendarDays className="h-4 w-4 text-slate-400" />
            Bookings · {formatDate(date)}
          </h2>
          <div className="mt-4 space-y-3">
            {dayBookings.length === 0 ? (
              <p className="py-6 text-center text-sm text-slate-400">No bookings yet.</p>
            ) : (
              dayBookings.map((b) => (
                <div key={b.id} className="flex items-start gap-3 rounded-lg border border-slate-100 p-3">
                  <div className="flex flex-col items-center rounded-md bg-brand-50 px-2 py-1 text-brand-700">
                    <Clock className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">{b.title}</p>
                    <p className="text-xs text-slate-500">
                      {fmt(b.start)} – {fmt(b.end)}
                    </p>
                    {b.company && <p className="truncate text-xs text-slate-400">{b.company}</p>}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Avatar name={b.employee} className="h-6 w-6 text-[10px]" />
                    <button
                      onClick={() => setCancelling(b)}
                      className="rounded-md p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      aria-label="Cancel booking"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {showForm && (
        <BookingForm
          roomName={room.building}
          date={date}
          employee={authUser.name}
          existing={dayBookings}
          onClose={() => setShowForm(false)}
          onCreate={(b) => {
            addBooking({ ...b, roomId });
            setShowForm(false);
          }}
        />
      )}

      {cancelling && (
        <ConfirmModal
          title="Cancel booking?"
          message={`This removes "${cancelling.title}" (${fmt(cancelling.start)}–${fmt(cancelling.end)}).`}
          confirmLabel="Cancel booking"
          onConfirm={() => { deleteBooking(cancelling.id); setCancelling(null); }}
          onClose={() => setCancelling(null)}
        />
      )}
    </>
  );
}

// ---- Booking form ----------------------------------------------------------
function BookingForm({
  roomName,
  date,
  employee,
  existing,
  onClose,
  onCreate,
}: {
  roomName: string;
  date: string;
  employee: string;
  existing: Booking[];
  onClose: () => void;
  onCreate: (b: Omit<Booking, "id" | "status" | "roomId">) => void;
}) {
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [start, setStart] = useState("09:00");
  const [end, setEnd] = useState("10:00");

  const startMin = toMin(start);
  const endMin = toMin(end);
  const invalidRange = endMin <= startMin;
  const conflict = existing.find((b) => overlaps(b, startMin, endMin));
  const canSave = title.trim() !== "" && !invalidRange && !conflict;

  return (
    <Modal
      title="New Booking"
      subtitle={`${roomName} · ${formatDate(date)}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button
            disabled={!canSave}
            onClick={() =>
              onCreate({
                title: title.trim(),
                company: company.trim() || undefined,
                employee,
                date,
                start,
                end,
              })
            }
          >
            Confirm Booking
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Meeting title">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Client proposal walkthrough" />
        </Field>
        <Field label="Company / Client (optional)">
          <Input value={company} onChange={(e) => setCompany(e.target.value)} placeholder="e.g. Zenith Tech Solutions" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Start">
            <Input type="time" value={start} onChange={(e) => setStart(e.target.value)} />
          </Field>
          <Field label="End">
            <Input type="time" value={end} onChange={(e) => setEnd(e.target.value)} />
          </Field>
        </div>

        {invalidRange && <Notice tone="warn">End time must be after the start time.</Notice>}
        {!invalidRange && conflict && (
          <Notice tone="error">
            Conflicts with “{conflict.title}” ({fmt(conflict.start)}–{fmt(conflict.end)}). Pick another slot.
          </Notice>
        )}
        {canSave && <Notice tone="ok">This slot is free — good to book.</Notice>}
      </div>
    </Modal>
  );
}

function Notice({ tone, children }: { tone: "ok" | "warn" | "error"; children: React.ReactNode }) {
  const styles = {
    ok: "bg-emerald-50 text-emerald-700",
    warn: "bg-amber-50 text-amber-700",
    error: "bg-rose-50 text-rose-700",
  }[tone];
  const Icon = tone === "ok" ? Check : AlertTriangle;
  return (
    <div className={cn("flex items-center gap-2 rounded-lg px-3 py-2 text-sm", styles)}>
      <Icon className="h-4 w-4 shrink-0" />
      <span>{children}</span>
    </div>
  );
}
