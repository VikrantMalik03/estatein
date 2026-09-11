import type { LeadStage } from "./data";

/** Tailwind classes for a soft status pill, keyed by lead stage. */
export const stageStyles: Record<LeadStage, string> = {
  New: "bg-slate-100 text-slate-700",
  Qualified: "bg-sky-100 text-sky-700",
  Contacted: "bg-violet-100 text-violet-700",
  "Site Visit": "bg-amber-100 text-amber-700",
  Negotiation: "bg-orange-100 text-orange-700",
  "Proposal Sent": "bg-indigo-100 text-indigo-700",
  "Closed Won": "bg-emerald-100 text-emerald-700",
  "Closed Lost": "bg-rose-100 text-rose-700",
};

export const propertyStatusStyles: Record<string, string> = {
  Available: "bg-emerald-100 text-emerald-700",
  Reserved: "bg-amber-100 text-amber-700",
  Sold: "bg-slate-200 text-slate-700",
  Leased: "bg-sky-100 text-sky-700",
};

export const proposalStatusStyles: Record<string, string> = {
  Sent: "bg-emerald-100 text-emerald-700",
  Pending: "bg-amber-100 text-amber-700",
  Failed: "bg-rose-100 text-rose-700",
  Manual: "bg-slate-100 text-slate-600",
};

export const dealStatusStyles: Record<string, string> = {
  Won: "bg-emerald-100 text-emerald-700",
  Lost: "bg-rose-100 text-rose-700",
};

export const bookingStatusStyles: Record<string, string> = {
  Booked: "bg-brand-100 text-brand-700",
  Cancelled: "bg-rose-100 text-rose-700",
  Completed: "bg-slate-100 text-slate-600",
};
