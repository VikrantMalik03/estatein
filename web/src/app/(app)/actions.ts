"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { processEnquiry } from "@/lib/enquiry";
import { toLead, toProperty, toBooking, toVisit, toDeal } from "@/lib/map";
import type { Lead, Property, Booking, SiteVisit, Deal } from "@/lib/data";

/** Resolve the caller's org id (server-side, RLS-safe). */
async function org() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { supabase, orgId: null as string | null, name: "" };
  const { data } = await supabase.from("profiles").select("org_id, full_name").eq("id", user.id).single();
  return { supabase, orgId: data?.org_id ?? null, name: data?.full_name ?? "" };
}

async function logActivity(orgId: string, a: { type: string; title: string; detail: string; employee: string }) {
  const supabase = await createClient();
  await supabase.from("activities").insert({ org_id: orgId, ...a });
}
async function notify(orgId: string, userId: string | undefined, title: string, detail: string) {
  const supabase = await createClient();
  await supabase.from("notifications").insert({ org_id: orgId, user_id: userId ?? null, title, detail, read: false });
}

type LeadInput = {
  name: string; email?: string; mobile?: string; company?: string;
  seatsRequired?: number; budget?: number; preferredLocation?: string;
  moveInTimeline?: string; message?: string; assignedTo: string;
};

export async function createLeadAction(input: LeadInput) {
  const { supabase, orgId } = await org();
  if (!orgId) return null;
  const hasEmail = !!(input.email?.trim());
  const { data } = await supabase.from("leads").insert({
    org_id: orgId, name: input.name, company: input.company ?? null,
    email: input.email ?? "", mobile: input.mobile ?? "",
    seats_required: input.seatsRequired ?? 0, budget: input.budget ?? 0,
    preferred_location: input.preferredLocation ?? "", move_in_timeline: input.moveInTimeline ?? "",
    message: input.message ?? "", stage: "New", source: "Manual",
    assigned_to: input.assignedTo, missing_info: [],
    proposal_status: hasEmail ? "Pending" : "Manual",
  }).select().single();
  if (!data) return null;

  // Fire the proposal pipeline immediately when an email address was provided.
  if (hasEmail) {
    const admin = createAdminClient();
    await processEnquiry(admin, orgId, data);
  }

  await logActivity(orgId, { type: "Lead", title: "New enquiry created", detail: `${input.name} · ${input.seatsRequired ?? 0} seats · ${input.preferredLocation ?? "—"}`, employee: input.assignedTo });
  await notify(orgId, undefined, "New enquiry created", `${input.name} added to the pipeline`);
  revalidatePath("/leads"); revalidatePath("/");

  // Re-fetch so the returned lead reflects the proposal_status set by processEnquiry.
  const { data: fresh } = await supabase.from("leads").select("*").eq("id", data.id).single();
  return fresh ? toLead(fresh) : toLead(data);
}

export async function moveLeadAction(id: string, stage: Lead["stage"]) {
  const { supabase, orgId } = await org();
  if (!orgId) return;
  await supabase.from("leads").update({ stage }).eq("id", id);
  revalidatePath("/leads"); revalidatePath("/");
}

type PropertyInput = Omit<Property, "id" | "image" | "vacantSeats">;

const propertyRow = (p: PropertyInput) => ({
  name: p.name, city: p.city, sector: p.sector, address: p.address, type: p.type,
  total_seats: p.totalSeats, occupied_seats: p.occupiedSeats, price_per_seat: p.pricePerSeat,
  price_note: p.priceNote, distance_from_metro: p.distanceFromMetro, amenities: p.amenities,
  contact_name: p.contactName, contact_phone: p.contactPhone, status: p.status,
});

export async function createPropertyAction(input: PropertyInput) {
  const { supabase, orgId } = await org();
  if (!orgId) return null;
  const covers = ["from-indigo-500 to-blue-500","from-emerald-500 to-teal-500","from-amber-500 to-orange-500","from-rose-500 to-pink-500","from-violet-500 to-purple-500","from-sky-500 to-cyan-500"];
  const { data } = await supabase.from("properties").insert({
    org_id: orgId, ...propertyRow(input),
    image: covers[Math.floor(Math.random() * covers.length)],
  }).select().single();
  if (!data) return null;
  await notify(orgId, undefined, "Space added", `${input.name} added to inventory`);
  revalidatePath("/properties");
  return toProperty(data);
}

const toMin = (t: string) => {
  const [h, m] = String(t).split(":").map(Number);
  return h * 60 + m;
};

export async function createBookingAction(input: Omit<Booking, "id" | "status" | "employee">) {
  const { supabase, orgId, name } = await org();
  if (!orgId) return null;

  // Re-validate against double-booking server-side (the client also guards this,
  // but a race or direct API call must not be able to create an overlap).
  const { data: existing } = await supabase
    .from("room_bookings")
    .select("start_time, end_time")
    .eq("room_id", input.roomId)
    .eq("booking_date", input.date)
    .eq("status", "Booked");
  const s = toMin(input.start);
  const e = toMin(input.end);
  const clash = (existing ?? []).some(
    (b) => s < toMin(b.end_time) && e > toMin(b.start_time)
  );
  if (clash) return null;

  const { data } = await supabase.from("room_bookings").insert({
    org_id: orgId, room_id: input.roomId, title: input.title, company: input.company ?? null,
    employee: name, booking_date: input.date, start_time: input.start, end_time: input.end, status: "Booked",
  }).select().single();
  if (!data) return null;
  await logActivity(orgId, { type: "Meeting", title: "Conference room booked", detail: `${input.title} · ${input.start}–${input.end}`, employee: name });
  await notify(orgId, undefined, "Booking confirmed", `${input.title} (${input.start}–${input.end})`);
  revalidatePath("/rooms");
  return toBooking(data);
}

export async function createSiteVisitAction(input: Omit<SiteVisit, "id">) {
  const { supabase, orgId } = await org();
  if (!orgId) return null;
  const { data } = await supabase.from("site_visits").insert({
    org_id: orgId, property: input.property, client: input.client, employee: input.employee,
    visit_date: input.date, visit_time: input.time, area: input.area,
  }).select().single();
  if (!data) return null;
  await logActivity(orgId, { type: "Site Visit", title: "Site visit scheduled", detail: `${input.client} · ${input.property}`, employee: input.employee });
  await notify(orgId, undefined, "Site visit scheduled", `${input.property} on ${input.date}`);
  revalidatePath("/site-visits");
  return toVisit(data);
}

export async function createDealAction(input: Omit<Deal, "id">) {
  const { supabase, orgId } = await org();
  if (!orgId) return null;
  const { data } = await supabase.from("deals").insert({
    org_id: orgId, client: input.client, property: input.property, amount: input.amount,
    brokerage: input.brokerage, closing_date: input.closingDate, status: input.status,
    employee: input.employee, lost_reason: input.lostReason ?? null,
  }).select().single();
  if (!data) return null;
  await logActivity(orgId, { type: "Deal", title: `Deal ${input.status.toLowerCase()}`, detail: `${input.client} · ${input.property}`, employee: input.employee });
  await notify(orgId, undefined, `Deal ${input.status.toLowerCase()}`, `${input.client} — ${input.property}`);
  revalidatePath("/deals"); revalidatePath("/");
  return toDeal(data);
}

// ---------------------------------------------------------------- updates ----

export async function updateLeadAction(id: string, input: LeadInput) {
  const { supabase, orgId } = await org();
  if (!orgId) return null;
  const { data } = await supabase.from("leads").update({
    name: input.name, company: input.company ?? null, email: input.email ?? "", mobile: input.mobile ?? "",
    seats_required: input.seatsRequired ?? 0, budget: input.budget ?? 0,
    preferred_location: input.preferredLocation ?? "", move_in_timeline: input.moveInTimeline ?? "",
    message: input.message ?? "", assigned_to: input.assignedTo,
  }).eq("id", id).select().single();
  revalidatePath("/leads"); revalidatePath("/");
  return data ? toLead(data) : null;
}

export async function updatePropertyAction(id: string, input: PropertyInput) {
  const { supabase, orgId } = await org();
  if (!orgId) return null;
  const { data } = await supabase.from("properties").update(propertyRow(input))
    .eq("id", id).select().single();
  revalidatePath("/properties");
  return data ? toProperty(data) : null;
}

export async function updateDealAction(id: string, input: Omit<Deal, "id">) {
  const { supabase, orgId } = await org();
  if (!orgId) return null;
  const { data } = await supabase.from("deals").update({
    client: input.client, property: input.property, amount: input.amount, brokerage: input.brokerage,
    closing_date: input.closingDate, status: input.status, employee: input.employee,
    lost_reason: input.lostReason ?? null,
  }).eq("id", id).select().single();
  revalidatePath("/deals"); revalidatePath("/");
  return data ? toDeal(data) : null;
}

export async function updateSiteVisitAction(id: string, input: Omit<SiteVisit, "id">) {
  const { supabase, orgId } = await org();
  if (!orgId) return null;
  const { data } = await supabase.from("site_visits").update({
    property: input.property, client: input.client, employee: input.employee,
    visit_date: input.date, visit_time: input.time, area: input.area,
  }).eq("id", id).select().single();
  revalidatePath("/site-visits");
  return data ? toVisit(data) : null;
}

// ---------------------------------------------------------------- deletes ----

export async function deleteLeadAction(id: string) {
  const { supabase, orgId } = await org();
  if (!orgId) return;
  await supabase.from("leads").delete().eq("id", id);
  revalidatePath("/leads"); revalidatePath("/");
}

export async function deletePropertyAction(id: string) {
  const { supabase, orgId } = await org();
  if (!orgId) return;
  await supabase.from("properties").delete().eq("id", id);
  revalidatePath("/properties");
}

export async function deleteDealAction(id: string) {
  const { supabase, orgId } = await org();
  if (!orgId) return;
  await supabase.from("deals").delete().eq("id", id);
  revalidatePath("/deals"); revalidatePath("/");
}

export async function deleteSiteVisitAction(id: string) {
  const { supabase, orgId } = await org();
  if (!orgId) return;
  await supabase.from("site_visits").delete().eq("id", id);
  revalidatePath("/site-visits");
}

export async function deleteBookingAction(id: string) {
  const { supabase, orgId } = await org();
  if (!orgId) return;
  await supabase.from("room_bookings").delete().eq("id", id);
  revalidatePath("/rooms");
}

export async function markAllReadAction() {
  const { supabase, orgId } = await org();
  if (!orgId) return;
  await supabase.from("notifications").update({ read: true }).eq("read", false);
}
