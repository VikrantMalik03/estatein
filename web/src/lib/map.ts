/**
 * Pure DB-row (snake_case) → UI-shape (camelCase) mappers.
 * No "use client"/"server-only" directive: shared by both server queries and
 * client-side optimistic updates.
 */
import { relativeTime } from "./utils";
import type {
  Lead, Property, Deal, Employee, ConferenceRoom, Booking, SiteVisit, Activity, AppNotification,
} from "./data";

export const roleLabel: Record<string, Employee["role"]> = {
  super_admin: "Super Admin",
  manager: "Manager",
  employee: "Employee",
};
export const roleKey = (label: Employee["role"]): "super_admin" | "manager" | "employee" =>
  label === "Super Admin" ? "super_admin" : label === "Manager" ? "manager" : "employee";

/* eslint-disable @typescript-eslint/no-explicit-any */
export const toLead = (r: any): Lead => ({
  id: r.id, name: r.name, company: r.company ?? undefined, email: r.email, mobile: r.mobile,
  seatsRequired: Number(r.seats_required ?? 0), budget: Number(r.budget ?? 0),
  preferredLocation: r.preferred_location ?? "", moveInTimeline: r.move_in_timeline ?? "",
  message: r.message ?? undefined,
  stage: r.stage, source: r.source, assignedTo: r.assigned_to,
  createdAt: r.created_at, lastContact: r.last_contact,
  missingInfo: r.missing_info?.length ? r.missing_info : undefined,
  proposalStatus: r.proposal_status ?? "Pending",
  proposedSpaces: r.proposed_spaces?.length ? r.proposed_spaces : undefined,
  proposalSentAt: r.proposal_sent_at ?? undefined,
});
export const toProperty = (r: any): Property => ({
  id: r.id, name: r.name, city: r.city, sector: r.sector ?? "", address: r.address ?? "",
  type: r.type, totalSeats: Number(r.total_seats ?? 0), occupiedSeats: Number(r.occupied_seats ?? 0),
  vacantSeats: Number(r.total_seats ?? 0) - Number(r.occupied_seats ?? 0),
  pricePerSeat: Number(r.price_per_seat ?? 0), priceNote: r.price_note ?? "",
  distanceFromMetro: r.distance_from_metro ?? "", amenities: r.amenities ?? [],
  contactName: r.contact_name ?? "", contactPhone: r.contact_phone ?? "",
  status: r.status, image: r.image,
});
export const toDeal = (r: any): Deal => ({
  id: r.id, client: r.client, property: r.property, amount: Number(r.amount),
  brokerage: Number(r.brokerage), closingDate: r.closing_date, status: r.status,
  employee: r.employee, lostReason: r.lost_reason ?? undefined,
});
export const toRoom = (r: any): ConferenceRoom => ({
  id: r.id, building: r.building, address: r.address, capacity: Number(r.capacity),
  amenities: r.amenities ?? [], status: r.status,
});
export const toBooking = (r: any): Booking => ({
  id: r.id, roomId: r.room_id, title: r.title, company: r.company ?? undefined,
  employee: r.employee, date: r.booking_date,
  start: String(r.start_time).slice(0, 5), end: String(r.end_time).slice(0, 5), status: r.status,
});
export const toVisit = (r: any): SiteVisit => ({
  id: r.id, property: r.property, client: r.client, employee: r.employee,
  date: r.visit_date, time: String(r.visit_time).slice(0, 5), area: r.area,
});
export const toActivity = (r: any): Activity => ({
  id: r.id, type: r.type, title: r.title, detail: r.detail, employee: r.employee,
  time: relativeTime(r.created_at),
});
export const toNotif = (r: any): AppNotification => ({
  id: r.id, title: r.title, detail: r.detail, time: relativeTime(r.created_at), read: r.read,
});
/* eslint-enable @typescript-eslint/no-explicit-any */

export type Snapshot = {
  leads: Lead[]; properties: Property[]; conferenceRooms: ConferenceRoom[]; bookings: Booking[];
  siteVisits: SiteVisit[]; deals: Deal[]; activities: Activity[]; notifications: AppNotification[];
  employees: Employee[];
};
