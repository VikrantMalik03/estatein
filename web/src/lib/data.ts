/**
 * Data layer (Supremework Coworking — Noida).
 *
 * The app models a coworking-space business: an inventory of locations sold by
 * the seat, and inbound client enquiries that are auto-matched to the best
 * spaces and answered with a proposal email.
 *
 * Each export is shaped the way a Supabase query returns it (after mapping in
 * `map.ts`), so the UI never has to know whether it's reading the live DB or
 * the demo seed.
 */

// ----------------------------- Types --------------------------------------

export type LeadStage =
  | "New"
  | "Qualified"
  | "Contacted"
  | "Site Visit"
  | "Negotiation"
  | "Proposal Sent"
  | "Closed Won"
  | "Closed Lost";

export const PIPELINE_STAGES: LeadStage[] = [
  "New",
  "Qualified",
  "Contacted",
  "Site Visit",
  "Negotiation",
  "Proposal Sent",
];

/** Status of the auto-generated proposal email for an enquiry. */
export type ProposalStatus = "Pending" | "Sent" | "Failed" | "Manual";

/** An inbound client enquiry (a "lead"). */
export type Lead = {
  id: string;
  name: string;
  company?: string;
  email: string;
  mobile: string;
  seatsRequired: number;
  budget: number; // total monthly budget in ₹ (0 = not provided)
  preferredLocation: string;
  moveInTimeline: string;
  message?: string;
  stage: LeadStage;
  source: "Email" | "Website" | "Manual";
  assignedTo: string;
  createdAt: string;
  lastContact: string;
  missingInfo?: string[];
  proposalStatus: ProposalStatus;
  proposedSpaces?: string[]; // names of the spaces sent in the proposal
  proposalSentAt?: string;
};

/** A coworking space / location in the inventory (a "property"). */
export type Property = {
  id: string;
  name: string;
  city: string;
  sector: string;
  address: string;
  type: string; // "Coworking" (room for "Managed Office" etc. later)
  totalSeats: number;
  occupiedSeats: number;
  vacantSeats: number;
  pricePerSeat: number; // ₹ per seat / month
  priceNote: string; // e.g. "+GST"
  distanceFromMetro: string;
  amenities: string[];
  contactName: string;
  contactPhone: string;
  status: "Available" | "Reserved" | "Sold" | "Leased";
  image: string; // gradient class for the placeholder cover
};

export type Deal = {
  id: string;
  client: string;
  property: string;
  amount: number;
  brokerage: number;
  closingDate: string;
  status: "Won" | "Lost";
  employee: string;
  lostReason?: string;
};

export type Employee = {
  id: string;
  name: string;
  role: "Super Admin" | "Manager" | "Employee";
  department: string;
  email: string;
  leads: number;
  deals: number;
  status: "Active" | "Inactive";
};

export type ConferenceRoom = {
  id: string;
  building: string;
  address: string;
  capacity: number;
  amenities: string[];
  status: "Active" | "Inactive";
};

export type Booking = {
  id: string;
  roomId: string;
  title: string;
  company?: string;
  employee: string;
  date: string; // YYYY-MM-DD
  start: string; // HH:MM (24h)
  end: string; // HH:MM
  status: "Booked" | "Cancelled" | "Completed";
};

export type SiteVisit = {
  id: string;
  property: string;
  client: string;
  employee: string;
  date: string;
  time: string;
  area: string;
};

export type Activity = {
  id: string;
  type: "Call" | "Email" | "Meeting" | "Site Visit" | "AI" | "Lead" | "Deal";
  title: string;
  detail: string;
  employee: string;
  time: string;
};

export type AppNotification = {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
};

// ----------------------------- Data ---------------------------------------
//
// No dummy data. The demo seed below holds only the one real inventory record
// from the Supremework inventory sheet so the UI isn't empty without a backend.
// Everything else starts empty and fills from real activity.

const covers = [
  "from-indigo-500 to-blue-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-orange-500",
  "from-rose-500 to-pink-500",
  "from-violet-500 to-purple-500",
  "from-sky-500 to-cyan-500",
];

export const employees: Employee[] = [];

export const leads: Lead[] = [];

export const properties: Property[] = [
  {
    id: "S-1",
    name: "Supremework Coworking",
    city: "Noida",
    sector: "Film City, Sector 16A",
    address:
      "Plot no. FC-24, Mindmill Corporate Tower, 2nd Floor, Film City, Sector-16A, Noida",
    type: "Coworking",
    totalSeats: 337,
    occupiedSeats: 64,
    vacantSeats: 273,
    pricePerSeat: 9500,
    priceNote: "+GST",
    distanceFromMetro: "500 m from Sector 18 metro",
    amenities: [
      "Unlimited tea & coffee",
      "Air conditioning",
      "Wi-Fi",
      "Power backup",
      "Housekeeping",
      "Printing",
      "Meeting room credits",
      "Conference room credits",
    ],
    contactName: "Anuj Kashyap",
    contactPhone: "8826250824",
    status: "Available",
    image: covers[0],
  },
];

export const deals: Deal[] = [];

export const conferenceRooms: ConferenceRoom[] = [];

export const bookings: Booking[] = [];

export const siteVisits: SiteVisit[] = [];

export const activities: Activity[] = [];

export const notifications: AppNotification[] = [];

export const TODAY = new Date().toISOString().slice(0, 10);

export function roomById(id: string) {
  return conferenceRooms.find((r) => r.id === id);
}
