"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  leads as seedLeads,
  properties as seedProperties,
  deals as seedDeals,
  employees as seedEmployees,
  bookings as seedBookings,
  siteVisits as seedSiteVisits,
  activities as seedActivities,
  notifications as seedNotifications,
  type Lead,
  type Property,
  type Deal,
  type Employee,
  type Booking,
  type SiteVisit,
  type Activity,
  type AppNotification,
  type LeadStage,
} from "./data";
import { uid } from "./utils";

type ModalKind = "lead" | "property" | "employee" | "visit" | null;

type State = {
  leads: Lead[];
  properties: Property[];
  deals: Deal[];
  employees: Employee[];
  bookings: Booking[];
  siteVisits: SiteVisit[];
  activities: Activity[];
  notifications: AppNotification[];
};

const seed = (): State => ({
  leads: seedLeads,
  properties: seedProperties,
  deals: seedDeals,
  employees: seedEmployees,
  bookings: seedBookings,
  siteVisits: seedSiteVisits,
  activities: seedActivities,
  notifications: seedNotifications,
});

type Store = State & {
  // modal manager
  modal: ModalKind;
  openModal: (m: ModalKind) => void;
  closeModal: () => void;
  // global search
  query: string;
  setQuery: (q: string) => void;
  // actions
  addLead: (l: Omit<Lead, "id" | "createdAt" | "lastContact" | "stage" | "source"> & Partial<Pick<Lead, "stage" | "source">>) => void;
  moveLead: (id: string, stage: LeadStage) => void;
  addProperty: (p: Omit<Property, "id" | "image">) => void;
  addEmployee: (e: Omit<Employee, "id" | "leads" | "deals" | "status">) => void;
  addBooking: (b: Omit<Booking, "id" | "status">) => void;
  addSiteVisit: (v: Omit<SiteVisit, "id">) => void;
  markAllRead: () => void;
  resetDemo: () => void;
};

const StoreContext = createContext<Store | null>(null);

const KEY = "estatein-store-v1";
const COVERS = [
  "from-indigo-500 to-blue-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-orange-500",
  "from-rose-500 to-pink-500",
  "from-violet-500 to-purple-500",
  "from-sky-500 to-cyan-500",
];

export function StoreProvider({ children }: { children: ReactNode }) {
  // Deterministic seed for SSR + first client render (no hydration mismatch).
  const [state, setState] = useState<State>(seed);
  const [modal, setModal] = useState<ModalKind>(null);
  const [query, setQuery] = useState("");
  const [hydrated, setHydrated] = useState(false);

  // Load persisted state after mount.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      // Intentional one-time hydration from persisted storage on mount.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setState(JSON.parse(raw));
    } catch {
      /* ignore corrupt storage */
    }
    setHydrated(true);
  }, []);

  // Persist on change (after hydration so we don't overwrite with the seed).
  useEffect(() => {
    if (hydrated) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, hydrated]);

  const logActivity = (a: Omit<Activity, "id" | "time">) =>
    setState((s) => ({
      ...s,
      activities: [{ ...a, id: uid("A"), time: "just now" }, ...s.activities],
    }));

  const notify = (title: string, detail: string) =>
    setState((s) => ({
      ...s,
      notifications: [
        { id: uid("N"), title, detail, time: "just now", read: false },
        ...s.notifications,
      ],
    }));

  const store: Store = useMemo(() => {
    return {
      ...state,
      modal,
      openModal: setModal,
      closeModal: () => setModal(null),
      query,
      setQuery,

      addLead: (l) => {
        const today = new Date().toISOString().slice(0, 10);
        const lead: Lead = {
          id: uid("L"),
          stage: l.stage ?? "New",
          source: l.source ?? "Manual",
          createdAt: today,
          lastContact: today,
          ...l,
        };
        setState((s) => ({ ...s, leads: [lead, ...s.leads] }));
        logActivity({
          type: "Lead",
          title: "New lead created",
          detail: `${lead.name} · ${lead.propertyType} · ${lead.location}`,
          employee: lead.assignedTo,
        });
        notify("New lead created", `${lead.name} added to the pipeline`);
      },

      moveLead: (id, stage) =>
        setState((s) => {
          const lead = s.leads.find((x) => x.id === id);
          if (lead && lead.stage !== stage) {
            // log outside of setState batch via microtask-safe approach
            queueMicrotask(() =>
              logActivity({
                type: "Lead",
                title: "Lead moved",
                detail: `${lead.name} → ${stage}`,
                employee: lead.assignedTo,
              })
            );
          }
          return {
            ...s,
            leads: s.leads.map((x) => (x.id === id ? { ...x, stage } : x)),
          };
        }),

      addProperty: (p) => {
        const prop: Property = {
          id: uid("P"),
          image: COVERS[Math.floor(Math.random() * COVERS.length)],
          ...p,
        };
        setState((s) => ({ ...s, properties: [prop, ...s.properties] }));
        notify("Property added", `${prop.name} added to inventory`);
      },

      addEmployee: (e) => {
        const emp: Employee = {
          id: uid("e"),
          leads: 0,
          deals: 0,
          status: "Active",
          ...e,
        };
        setState((s) => ({ ...s, employees: [emp, ...s.employees] }));
        notify("Employee added", `${emp.name} joined ${emp.department}`);
      },

      addBooking: (b) => {
        const booking: Booking = { id: uid("B"), status: "Booked", ...b };
        setState((s) => ({ ...s, bookings: [booking, ...s.bookings] }));
        logActivity({
          type: "Meeting",
          title: "Conference room booked",
          detail: `${booking.title} · ${booking.start}–${booking.end}`,
          employee: booking.employee,
        });
        notify("Booking confirmed", `${booking.title} (${booking.start}–${booking.end})`);
      },

      addSiteVisit: (v) => {
        const visit: SiteVisit = { id: uid("V"), ...v };
        setState((s) => ({ ...s, siteVisits: [visit, ...s.siteVisits] }));
        logActivity({
          type: "Site Visit",
          title: "Site visit scheduled",
          detail: `${visit.client} · ${visit.property}`,
          employee: visit.employee,
        });
        notify("Site visit scheduled", `${visit.property} on ${visit.date}`);
      },

      markAllRead: () =>
        setState((s) => ({
          ...s,
          notifications: s.notifications.map((n) => ({ ...n, read: true })),
        })),

      resetDemo: () => {
        localStorage.removeItem(KEY);
        setState(seed());
      },
    };
  }, [state, modal, query]);

  return (
    <StoreContext.Provider value={store}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within <StoreProvider>");
  return ctx;
}
