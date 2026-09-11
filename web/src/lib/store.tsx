"use client";

import {
  createContext, useContext, useEffect, useMemo, useState, type ReactNode,
} from "react";
import {
  leads as seedLeads, properties as seedProperties, deals as seedDeals, employees as seedEmployees,
  conferenceRooms as seedRooms, bookings as seedBookings, siteVisits as seedSiteVisits,
  activities as seedActivities, notifications as seedNotifications,
  type Lead, type Property, type Employee, type Booking, type Deal,
  type SiteVisit, type Activity, type LeadStage,
} from "./data";
import { uid } from "./utils";
import { roleKey, type Snapshot } from "./map";
import { isSupabaseConfigured } from "./config";
import {
  createLeadAction, moveLeadAction, createPropertyAction, createBookingAction,
  createSiteVisitAction, createDealAction, markAllReadAction,
  updateLeadAction, updatePropertyAction, updateDealAction, updateSiteVisitAction,
  deleteLeadAction, deletePropertyAction, deleteDealAction, deleteSiteVisitAction, deleteBookingAction,
} from "@/app/(app)/actions";
import {
  createEmployeeAction, updateEmployeeAction, deleteEmployeeAction,
} from "@/app/(app)/employee-actions";

type ModalKind = "lead" | "property" | "employee" | "visit" | "deal" | null;
type ModalData = Lead | Property | Employee | SiteVisit | Deal | null;
type State = Snapshot;

/** Editable enquiry fields (auto fields like stage/proposalStatus are derived). */
export type LeadInput = {
  name: string; email: string; mobile: string; company?: string;
  seatsRequired: number; budget: number; preferredLocation: string;
  moveInTimeline: string; message?: string; assignedTo: string;
};
/** Editable space fields (vacantSeats is derived, image is auto-assigned). */
export type PropertyInput = Omit<Property, "id" | "image" | "vacantSeats">;

const seed = (): State => ({
  leads: seedLeads, properties: seedProperties, conferenceRooms: seedRooms, deals: seedDeals,
  employees: seedEmployees, bookings: seedBookings, siteVisits: seedSiteVisits,
  activities: seedActivities, notifications: seedNotifications,
});

type Store = State & {
  mode: "demo" | "backend";
  modal: ModalKind;
  modalData: ModalData;
  openModal: (m: ModalKind, data?: ModalData) => void;
  closeModal: () => void;
  query: string;
  setQuery: (q: string) => void;
  addLead: (l: LeadInput) => void;
  updateLead: (id: string, l: LeadInput) => void;
  deleteLead: (id: string) => void;
  moveLead: (id: string, stage: LeadStage) => void;
  addProperty: (p: PropertyInput) => void;
  updateProperty: (id: string, p: PropertyInput) => void;
  deleteProperty: (id: string) => void;
  addEmployee: (e: Omit<Employee, "id" | "leads" | "deals" | "status">) => void;
  updateEmployee: (id: string, e: Pick<Employee, "name" | "role" | "department">) => void;
  deleteEmployee: (id: string) => void;
  addBooking: (b: Omit<Booking, "id" | "status">) => void;
  deleteBooking: (id: string) => void;
  addSiteVisit: (v: Omit<SiteVisit, "id">) => void;
  updateSiteVisit: (id: string, v: Omit<SiteVisit, "id">) => void;
  deleteSiteVisit: (id: string) => void;
  addDeal: (d: Omit<Deal, "id">) => void;
  updateDeal: (id: string, d: Omit<Deal, "id">) => void;
  deleteDeal: (id: string) => void;
  markAllRead: () => void;
  resetDemo: () => void;
};

const StoreContext = createContext<Store | null>(null);
const KEY = "estatein-store-v1";
const COVERS = ["from-indigo-500 to-blue-500","from-emerald-500 to-teal-500","from-amber-500 to-orange-500","from-rose-500 to-pink-500","from-violet-500 to-purple-500","from-sky-500 to-cyan-500"];

export function StoreProvider({ children, initial }: { children: ReactNode; initial?: Snapshot }) {
  const backend = isSupabaseConfigured;
  // Backend: data comes from the server (reliable auth). Demo: local seed.
  const [state, setState] = useState<State>(backend ? (initial ?? seed()) : seed());
  const [modal, setModal] = useState<ModalKind>(null);
  const [modalData, setModalData] = useState<ModalData>(null);
  const [query, setQuery] = useState("");
  const [hydrated, setHydrated] = useState(false);

  // Demo mode only: hydrate/persist via localStorage.
  useEffect(() => {
    if (backend) return;
    try {
      const raw = localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setState(JSON.parse(raw));
    } catch { /* ignore */ }
    setHydrated(true);
  }, [backend]);

  useEffect(() => {
    if (!backend && hydrated) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, hydrated, backend]);

  // If the server sends a fresh snapshot (navigation/refresh), adopt it.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (backend && initial) setState(initial);
  }, [backend, initial]);

  const prepend = <K extends keyof State>(key: K, item: State[K][number]) =>
    setState((s) => ({ ...s, [key]: [item, ...(s[key] as unknown[])] as State[K] }));
  const localActivity = (a: Omit<Activity, "id" | "time">) =>
    setState((s) => ({ ...s, activities: [{ ...a, id: uid("A"), time: "just now" }, ...s.activities] }));
  const localNotify = (title: string, detail: string) =>
    setState((s) => ({ ...s, notifications: [{ id: uid("N"), title, detail, time: "just now", read: false }, ...s.notifications] }));

  const store: Store = useMemo(() => {
    const today = () => new Date().toISOString().slice(0, 10);

    return {
      ...state,
      mode: backend ? "backend" : "demo",
      modal,
      modalData,
      openModal: (m: ModalKind, data: ModalData = null) => { setModal(m); setModalData(data); },
      closeModal: () => { setModal(null); setModalData(null); },
      query,
      setQuery,

      addLead: (l) => {
        if (backend) {
          createLeadAction(l).then((lead) => { if (lead) prepend("leads", lead); });
          localActivity({ type: "Lead", title: "New enquiry created", detail: `${l.name} · ${l.seatsRequired} seats · ${l.preferredLocation || "—"}`, employee: l.assignedTo });
          localNotify("New enquiry created", `${l.name} added to the pipeline`);
          return;
        }
        const lead: Lead = {
          id: uid("L"), stage: "New", source: "Manual", proposalStatus: "Manual",
          createdAt: today(), lastContact: today(), ...l,
        };
        prepend("leads", lead);
        localActivity({ type: "Lead", title: "New enquiry created", detail: `${lead.name} · ${lead.seatsRequired} seats · ${lead.preferredLocation || "—"}`, employee: lead.assignedTo });
        localNotify("New enquiry created", `${lead.name} added to the pipeline`);
      },

      moveLead: (id, stage) => {
        let moved: Lead | undefined;
        setState((s) => {
          moved = s.leads.find((x) => x.id === id);
          return { ...s, leads: s.leads.map((x) => (x.id === id ? { ...x, stage } : x)) };
        });
        if (backend) moveLeadAction(id, stage);
        if (moved && moved.stage !== stage)
          localActivity({ type: "Lead", title: "Lead moved", detail: `${moved.name} → ${stage}`, employee: moved.assignedTo });
      },

      addProperty: (p) => {
        if (backend) {
          createPropertyAction(p).then((prop) => { if (prop) prepend("properties", prop); });
          localNotify("Space added", `${p.name} added to inventory`);
          return;
        }
        prepend("properties", { id: uid("S"), image: COVERS[Math.floor(Math.random() * COVERS.length)], vacantSeats: p.totalSeats - p.occupiedSeats, ...p });
        localNotify("Space added", `${p.name} added to inventory`);
      },

      addEmployee: (e) => {
        if (backend) {
          createEmployeeAction({ name: e.name, email: e.email, role: roleKey(e.role), department: e.department })
            .then((res) => {
              if (res.ok) {
                prepend("employees", { id: uid("e"), leads: 0, deals: 0, status: "Active", ...e });
                localNotify("Employee added", `${e.name} · temp password ${res.tempPassword}`);
              } else {
                localNotify("Could not add employee", res.error ?? "Unknown error");
              }
            });
          return;
        }
        prepend("employees", { id: uid("e"), leads: 0, deals: 0, status: "Active", ...e });
        localNotify("Employee added", `${e.name} joined ${e.department}`);
      },

      addBooking: (b) => {
        if (backend) {
          createBookingAction({ roomId: b.roomId, title: b.title, company: b.company, date: b.date, start: b.start, end: b.end })
            .then((bk) => {
              if (bk) {
                prepend("bookings", bk);
                localActivity({ type: "Meeting", title: "Conference room booked", detail: `${b.title} · ${b.start}–${b.end}`, employee: b.employee });
                localNotify("Booking confirmed", `${b.title} (${b.start}–${b.end})`);
              } else {
                localNotify("Booking failed", `That slot is no longer available for "${b.title}".`);
              }
            });
          return;
        }
        const booking: Booking = { id: uid("B"), status: "Booked", ...b };
        prepend("bookings", booking);
        localActivity({ type: "Meeting", title: "Conference room booked", detail: `${booking.title} · ${booking.start}–${booking.end}`, employee: booking.employee });
        localNotify("Booking confirmed", `${booking.title} (${booking.start}–${booking.end})`);
      },

      addSiteVisit: (v) => {
        if (backend) {
          createSiteVisitAction(v).then((sv) => { if (sv) prepend("siteVisits", sv); });
          localActivity({ type: "Site Visit", title: "Site visit scheduled", detail: `${v.client} · ${v.property}`, employee: v.employee });
          localNotify("Site visit scheduled", `${v.property} on ${v.date}`);
          return;
        }
        const visit: SiteVisit = { id: uid("V"), ...v };
        prepend("siteVisits", visit);
        localActivity({ type: "Site Visit", title: "Site visit scheduled", detail: `${visit.client} · ${visit.property}`, employee: visit.employee });
        localNotify("Site visit scheduled", `${visit.property} on ${visit.date}`);
      },

      addDeal: (d) => {
        if (backend) {
          createDealAction(d).then((deal) => { if (deal) prepend("deals", deal); });
          localActivity({ type: "Deal", title: `Deal ${d.status.toLowerCase()}`, detail: `${d.client} · ${d.property}`, employee: d.employee });
          localNotify(`Deal ${d.status.toLowerCase()}`, `${d.client} — ${d.property}`);
          return;
        }
        const deal: Deal = { id: uid("D"), ...d };
        prepend("deals", deal);
        localActivity({ type: "Deal", title: `Deal ${deal.status.toLowerCase()}`, detail: `${deal.client} · ${deal.property}`, employee: deal.employee });
        localNotify(`Deal ${deal.status.toLowerCase()}`, `${deal.client} — ${deal.property}`);
      },

      updateLead: (id, l) => {
        setState((s) => ({ ...s, leads: s.leads.map((x) => (x.id === id ? { ...x, ...l } : x)) }));
        if (backend) updateLeadAction(id, l);
      },
      deleteLead: (id) => {
        setState((s) => ({ ...s, leads: s.leads.filter((x) => x.id !== id) }));
        if (backend) deleteLeadAction(id);
      },

      updateProperty: (id, p) => {
        setState((s) => ({ ...s, properties: s.properties.map((x) => (x.id === id ? { ...x, ...p, vacantSeats: p.totalSeats - p.occupiedSeats } : x)) }));
        if (backend) updatePropertyAction(id, p);
      },
      deleteProperty: (id) => {
        setState((s) => ({ ...s, properties: s.properties.filter((x) => x.id !== id) }));
        if (backend) deletePropertyAction(id);
      },

      updateEmployee: (id, e) => {
        setState((s) => ({ ...s, employees: s.employees.map((x) => (x.id === id ? { ...x, ...e } : x)) }));
        if (backend) updateEmployeeAction(id, { name: e.name, role: roleKey(e.role), department: e.department })
          .then((res) => { if (!res.ok) localNotify("Could not update employee", res.error ?? "Unknown error"); });
      },
      deleteEmployee: (id) => {
        if (backend) {
          deleteEmployeeAction(id).then((res) => {
            if (res.ok) setState((s) => ({ ...s, employees: s.employees.filter((x) => x.id !== id) }));
            else localNotify("Could not delete employee", res.error ?? "Unknown error");
          });
          return;
        }
        setState((s) => ({ ...s, employees: s.employees.filter((x) => x.id !== id) }));
      },

      deleteBooking: (id) => {
        setState((s) => ({ ...s, bookings: s.bookings.filter((x) => x.id !== id) }));
        if (backend) deleteBookingAction(id);
      },

      updateSiteVisit: (id, v) => {
        setState((s) => ({ ...s, siteVisits: s.siteVisits.map((x) => (x.id === id ? { ...x, ...v } : x)) }));
        if (backend) updateSiteVisitAction(id, v);
      },
      deleteSiteVisit: (id) => {
        setState((s) => ({ ...s, siteVisits: s.siteVisits.filter((x) => x.id !== id) }));
        if (backend) deleteSiteVisitAction(id);
      },

      updateDeal: (id, d) => {
        setState((s) => ({ ...s, deals: s.deals.map((x) => (x.id === id ? { ...x, ...d } : x)) }));
        if (backend) updateDealAction(id, d);
      },
      deleteDeal: (id) => {
        setState((s) => ({ ...s, deals: s.deals.filter((x) => x.id !== id) }));
        if (backend) deleteDealAction(id);
      },

      markAllRead: () => {
        setState((s) => ({ ...s, notifications: s.notifications.map((n) => ({ ...n, read: true })) }));
        if (backend) markAllReadAction();
      },

      resetDemo: () => {
        if (backend) { window.location.reload(); return; }
        localStorage.removeItem(KEY);
        setState(seed());
      },
    };
  }, [state, modal, modalData, query, backend]);

  return <StoreContext.Provider value={store}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within <StoreProvider>");
  return ctx;
}
