/**
 * Mock data layer (Indian market).
 *
 * This mirrors the PRD's database design. Each export is shaped the way a
 * Supabase query would return it, so swapping these constants for real
 * `supabase.from(...).select()` calls later is a drop-in change — the UI
 * never needs to know the difference.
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

export type Lead = {
  id: string;
  name: string;
  company?: string;
  email: string;
  mobile: string;
  propertyType: string;
  location: string;
  area: string;
  budget: number; // INR (total for purchase, annual rent for lease)
  purpose: "Lease" | "Purchase";
  stage: LeadStage;
  source: "Email" | "Website" | "Manual";
  assignedTo: string;
  createdAt: string;
  lastContact: string;
  missingInfo?: string[];
};

export type Property = {
  id: string;
  name: string;
  builder: string;
  city: string;
  area: string;
  type: string;
  carpetArea: number; // sqft
  furnishing: "Furnished" | "Unfurnished" | "Semi-Furnished";
  price: number; // INR
  priceType: "Sale" | "Lease";
  parking: number;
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

export const employees: Employee[] = [
  { id: "e1", name: "Priya Sharma", role: "Manager", department: "Commercial", email: "priya@estatein.in", leads: 38, deals: 9, status: "Active" },
  { id: "e2", name: "Rahul Verma", role: "Employee", department: "Commercial", email: "rahul@estatein.in", leads: 27, deals: 6, status: "Active" },
  { id: "e3", name: "Ananya Iyer", role: "Employee", department: "Residential", email: "ananya@estatein.in", leads: 31, deals: 7, status: "Active" },
  { id: "e4", name: "Vikram Singh", role: "Employee", department: "Residential", email: "vikram@estatein.in", leads: 19, deals: 3, status: "Active" },
  { id: "e5", name: "Neha Gupta", role: "Super Admin", department: "Operations", email: "neha@estatein.in", leads: 0, deals: 0, status: "Active" },
];

export const leads: Lead[] = [
  { id: "L-1042", name: "Ahuja Industries", company: "Ahuja Industries Pvt Ltd", email: "procurement@ahujaind.in", mobile: "+91 98200 17788", propertyType: "Office", location: "Noida Sector 62", area: "5,000 sqft", budget: 4800000, purpose: "Lease", stage: "New", source: "Email", assignedTo: "Rahul Verma", createdAt: "2026-06-11", lastContact: "2026-06-11", missingInfo: ["Budget", "Timeline"] },
  { id: "L-1041", name: "Nisha Rao", email: "nisha.rao@gmail.com", mobile: "+91 99300 21145", propertyType: "Apartment", location: "Powai, Mumbai", area: "1,800 sqft", budget: 32000000, purpose: "Purchase", stage: "Qualified", source: "Website", assignedTo: "Ananya Iyer", createdAt: "2026-06-10", lastContact: "2026-06-11" },
  { id: "L-1040", name: "Zenith Tech", company: "Zenith Tech Solutions", email: "admin@zenithtech.in", mobile: "+91 80451 31200", propertyType: "Office", location: "Whitefield, Bangalore", area: "8,000 sqft", budget: 9600000, purpose: "Lease", stage: "Contacted", source: "Email", assignedTo: "Priya Sharma", createdAt: "2026-06-09", lastContact: "2026-06-11" },
  { id: "L-1039", name: "Arjun Mehta", email: "arjun.mehta@outlook.com", mobile: "+91 97778 44104", propertyType: "Villa", location: "Whitefield, Bangalore", area: "4,200 sqft", budget: 68000000, purpose: "Purchase", stage: "Site Visit", source: "Manual", assignedTo: "Vikram Singh", createdAt: "2026-06-06", lastContact: "2026-06-10" },
  { id: "L-1038", name: "Bright Retail Co.", company: "Bright Retail Co.", email: "leasing@brightretail.in", mobile: "+91 98101 96633", propertyType: "Retail", location: "Connaught Place, Delhi", area: "2,500 sqft", budget: 7200000, purpose: "Lease", stage: "Negotiation", source: "Email", assignedTo: "Rahul Verma", createdAt: "2026-06-02", lastContact: "2026-06-11" },
  { id: "L-1037", name: "Fatima Sheikh", email: "fatima.sheikh@gmail.com", mobile: "+91 90040 22995", propertyType: "Apartment", location: "Lower Parel, Mumbai", area: "2,100 sqft", budget: 51000000, purpose: "Purchase", stage: "Proposal Sent", source: "Website", assignedTo: "Ananya Iyer", createdAt: "2026-05-28", lastContact: "2026-06-09" },
  { id: "L-1036", name: "Quantum Labs", company: "Quantum Labs Pvt Ltd", email: "ops@quantumlabs.in", mobile: "+91 40882 77410", propertyType: "Office", location: "HITEC City, Hyderabad", area: "3,200 sqft", budget: 3600000, purpose: "Lease", stage: "Qualified", source: "Email", assignedTo: "Priya Sharma", createdAt: "2026-06-08", lastContact: "2026-06-10" },
  { id: "L-1035", name: "Imran Khan", email: "imran.khan@gmail.com", mobile: "+91 98666 38812", propertyType: "Villa", location: "Koregaon Park, Pune", area: "6,500 sqft", budget: 145000000, purpose: "Purchase", stage: "Negotiation", source: "Manual", assignedTo: "Vikram Singh", createdAt: "2026-05-20", lastContact: "2026-06-08" },
  { id: "L-1034", name: "Cedar Foods", company: "Cedar Foods Trading", email: "facilities@cedarfoods.in", mobile: "+91 22209 99812", propertyType: "Warehouse", location: "Bhiwandi, Mumbai", area: "12,000 sqft", budget: 14400000, purpose: "Lease", stage: "New", source: "Email", assignedTo: "Rahul Verma", createdAt: "2026-06-12", lastContact: "2026-06-12", missingInfo: ["Lease/Purchase"] },
  { id: "L-1033", name: "Hina Qureshi", email: "hina.q@gmail.com", mobile: "+91 95712 33390", propertyType: "Apartment", location: "Hinjewadi, Pune", area: "1,500 sqft", budget: 14000000, purpose: "Purchase", stage: "Contacted", source: "Website", assignedTo: "Ananya Iyer", createdAt: "2026-06-07", lastContact: "2026-06-10" },
];

const covers = [
  "from-indigo-500 to-blue-500",
  "from-emerald-500 to-teal-500",
  "from-amber-500 to-orange-500",
  "from-rose-500 to-pink-500",
  "from-violet-500 to-purple-500",
  "from-sky-500 to-cyan-500",
];

export const properties: Property[] = [
  { id: "P-201", name: "Logix Cyber Park", builder: "Logix Group", city: "Noida", area: "Sector 62", type: "Office", carpetArea: 5200, furnishing: "Semi-Furnished", price: 5200000, priceType: "Lease", parking: 6, status: "Available", image: covers[0] },
  { id: "P-202", name: "Lodha Bellissimo", builder: "Lodha Group", city: "Mumbai", area: "Powai", type: "Apartment", carpetArea: 1850, furnishing: "Furnished", price: 34000000, priceType: "Sale", parking: 2, status: "Available", image: covers[1] },
  { id: "P-203", name: "Prestige Tech Park", builder: "Prestige Group", city: "Bangalore", area: "Whitefield", type: "Office", carpetArea: 8200, furnishing: "Unfurnished", price: 9800000, priceType: "Lease", parking: 10, status: "Reserved", image: covers[2] },
  { id: "P-204", name: "Brigade Orchards Villa", builder: "Brigade Group", city: "Bangalore", area: "Whitefield", type: "Villa", carpetArea: 4300, furnishing: "Unfurnished", price: 69500000, priceType: "Sale", parking: 3, status: "Available", image: covers[3] },
  { id: "P-205", name: "DLF CyberHub Retail", builder: "DLF Ltd", city: "Delhi", area: "Connaught Place", type: "Retail", carpetArea: 2600, furnishing: "Unfurnished", price: 7400000, priceType: "Lease", parking: 2, status: "Available", image: covers[4] },
  { id: "P-206", name: "Oberoi Three Sixty West", builder: "Oberoi Realty", city: "Mumbai", area: "Lower Parel", type: "Apartment", carpetArea: 2150, furnishing: "Furnished", price: 52000000, priceType: "Sale", parking: 2, status: "Available", image: covers[5] },
  { id: "P-207", name: "Bhiwandi Logistics Bay", builder: "IndoSpace", city: "Mumbai", area: "Bhiwandi", type: "Warehouse", carpetArea: 12500, furnishing: "Unfurnished", price: 15000000, priceType: "Lease", parking: 8, status: "Available", image: covers[0] },
  { id: "P-208", name: "Godrej Park Retreat Villa", builder: "Godrej Properties", city: "Pune", area: "Koregaon Park", type: "Villa", carpetArea: 6600, furnishing: "Furnished", price: 148000000, priceType: "Sale", parking: 4, status: "Reserved", image: covers[1] },
];

export const deals: Deal[] = [
  { id: "D-88", client: "Vertex Capital", property: "Prestige Tech Park", amount: 9600000, brokerage: 480000, closingDate: "2026-06-09", status: "Won", employee: "Priya Sharma" },
  { id: "D-87", client: "Nisha Rao", property: "Lodha Bellissimo", amount: 33000000, brokerage: 660000, closingDate: "2026-06-05", status: "Won", employee: "Ananya Iyer" },
  { id: "D-86", client: "Stellar Foods", property: "Bhiwandi Logistics Bay", amount: 14400000, brokerage: 720000, closingDate: "2026-05-30", status: "Won", employee: "Rahul Verma" },
  { id: "D-85", client: "Karan Bhatia", property: "Oberoi Three Sixty West", amount: 0, brokerage: 0, closingDate: "2026-05-27", status: "Lost", employee: "Vikram Singh", lostReason: "Competitor" },
  { id: "D-84", client: "Horizon Media", property: "Logix Cyber Park", amount: 4800000, brokerage: 240000, closingDate: "2026-05-22", status: "Won", employee: "Rahul Verma" },
  { id: "D-83", client: "Aisha Mansoor", property: "Brigade Orchards Villa", amount: 0, brokerage: 0, closingDate: "2026-05-18", status: "Lost", employee: "Vikram Singh", lostReason: "Budget Issue" },
];

export const conferenceRooms: ConferenceRoom[] = [
  { id: "R-1", building: "Logix Cyber Park", address: "Sector 62, Noida", capacity: 12, amenities: ["Projector", "Video Conferencing", "Whiteboard"], status: "Active" },
  { id: "R-2", building: "Prestige Tech Park", address: "Whitefield, Bangalore", capacity: 8, amenities: ["TV Screen", "Whiteboard"], status: "Active" },
  { id: "R-3", building: "One BKC", address: "Bandra Kurla Complex, Mumbai", capacity: 6, amenities: ["TV Screen", "Video Conferencing"], status: "Active" },
];

// Bookings centered on "today" = 2026-06-12 for a realistic calendar.
export const bookings: Booking[] = [
  { id: "B-301", roomId: "R-1", title: "Zenith Tech — lease walkthrough", company: "Zenith Tech Solutions", employee: "Priya Sharma", date: "2026-06-12", start: "09:30", end: "10:30", status: "Booked" },
  { id: "B-302", roomId: "R-1", title: "Team pipeline review", employee: "Rahul Verma", date: "2026-06-12", start: "11:00", end: "12:00", status: "Booked" },
  { id: "B-303", roomId: "R-1", title: "Ahuja Industries — proposal", company: "Ahuja Industries Pvt Ltd", employee: "Rahul Verma", date: "2026-06-12", start: "14:00", end: "15:30", status: "Booked" },
  { id: "B-304", roomId: "R-2", title: "Quantum Labs intro call", company: "Quantum Labs Pvt Ltd", employee: "Priya Sharma", date: "2026-06-12", start: "10:00", end: "11:00", status: "Booked" },
  { id: "B-305", roomId: "R-2", title: "Fit-out discussion", employee: "Ananya Iyer", date: "2026-06-12", start: "15:00", end: "16:00", status: "Booked" },
  { id: "B-306", roomId: "R-3", title: "Nisha Rao — closing", company: "Private client", employee: "Ananya Iyer", date: "2026-06-12", start: "13:00", end: "14:00", status: "Booked" },
  { id: "B-307", roomId: "R-1", title: "Cedar Foods site briefing", company: "Cedar Foods Trading", employee: "Rahul Verma", date: "2026-06-13", start: "10:00", end: "11:00", status: "Booked" },
  { id: "B-308", roomId: "R-2", title: "Investor walkthrough", employee: "Priya Sharma", date: "2026-06-13", start: "12:00", end: "13:30", status: "Booked" },
];

export const siteVisits: SiteVisit[] = [
  { id: "V-51", property: "Lodha Bellissimo", client: "Nisha Rao", employee: "Ananya Iyer", date: "2026-06-12", time: "16:00", area: "Powai, Mumbai" },
  { id: "V-52", property: "Brigade Orchards Villa", client: "Arjun Mehta", employee: "Vikram Singh", date: "2026-06-13", time: "11:00", area: "Whitefield, Bangalore" },
  { id: "V-53", property: "Logix Cyber Park", client: "Zenith Tech", employee: "Priya Sharma", date: "2026-06-13", time: "14:30", area: "Sector 62, Noida" },
  { id: "V-54", property: "Oberoi Three Sixty West", client: "Fatima Sheikh", employee: "Ananya Iyer", date: "2026-06-14", time: "10:00", area: "Lower Parel, Mumbai" },
  { id: "V-55", property: "Godrej Park Retreat Villa", client: "Imran Khan", employee: "Vikram Singh", date: "2026-06-15", time: "17:00", area: "Koregaon Park, Pune" },
];

export const activities: Activity[] = [
  { id: "A-1", type: "AI", title: "Requirement extracted from email", detail: "Ahuja Industries — 5,000 sqft office, Noida Sector 62, Lease", employee: "System", time: "9 min ago" },
  { id: "A-2", type: "Email", title: "Follow-up email sent", detail: "Asked Cedar Foods for lease vs. purchase preference", employee: "Rahul Verma", time: "32 min ago" },
  { id: "A-3", type: "Call", title: "Call completed", detail: "Discussed budget with Zenith Tech Solutions (12 min)", employee: "Priya Sharma", time: "1 hr ago" },
  { id: "A-4", type: "Meeting", title: "Meeting scheduled", detail: "Pipeline review · Logix Cyber Park conference room", employee: "Rahul Verma", time: "2 hrs ago" },
  { id: "A-5", type: "Site Visit", title: "Site visit completed", detail: "Arjun Mehta visited Brigade Orchards Villa", employee: "Vikram Singh", time: "3 hrs ago" },
  { id: "A-6", type: "Email", title: "Proposal sent", detail: "3 matching units sent to Fatima Sheikh", employee: "Ananya Iyer", time: "5 hrs ago" },
];

export const notifications: AppNotification[] = [
  { id: "N-1", title: "New lead from email", detail: "Cedar Foods — warehouse enquiry, Bhiwandi", time: "9 min ago", read: false },
  { id: "N-2", title: "Missing info detected", detail: "Ahuja Industries lead is missing budget & timeline", time: "30 min ago", read: false },
  { id: "N-3", title: "Booking confirmed", detail: "Logix Cyber Park room booked 2:00–3:30 PM", time: "1 hr ago", read: true },
];

// ----------------------------- Derived metrics ----------------------------

export const baseMetrics = {
  monthlyRevenue: 4860000, // ₹48.6 L brokerage this month
  totalLeads: 142,
  qualifiedLeads: 58,
  avgResponseMins: 7,
  conversionRate: 0.32,
};

// Revenue trend for the dashboard chart (last 8 months, in ₹ lakh).
export const revenueTrend = [
  { month: "Nov", revenue: 28 },
  { month: "Dec", revenue: 31 },
  { month: "Jan", revenue: 34 },
  { month: "Feb", revenue: 33 },
  { month: "Mar", revenue: 41 },
  { month: "Apr", revenue: 44 },
  { month: "May", revenue: 47 },
  { month: "Jun", revenue: 49 },
];

export const TODAY = "2026-06-12";

export function roomById(id: string) {
  return conferenceRooms.find((r) => r.id === id);
}
