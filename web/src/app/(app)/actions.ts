"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { toLead, toProperty, toBooking, toVisit } from "@/lib/map";
import type { Lead, Property, Booking, SiteVisit } from "@/lib/data";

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

export async function createLeadAction(input: {
  name: string; email?: string; mobile?: string; propertyType: string; location: string;
  area?: string; budget?: number; purpose: Lead["purpose"]; assignedTo: string;
}) {
  const { supabase, orgId } = await org();
  if (!orgId) return null;
  const { data } = await supabase.from("leads").insert({
    org_id: orgId, name: input.name, email: input.email ?? "", mobile: input.mobile ?? "",
    property_type: input.propertyType, location: input.location, area: input.area ?? "",
    budget: input.budget ?? 0, purpose: input.purpose, stage: "New", source: "Manual",
    assigned_to: input.assignedTo, missing_info: [],
  }).select().single();
  if (!data) return null;
  await logActivity(orgId, { type: "Lead", title: "New lead created", detail: `${input.name} · ${input.propertyType} · ${input.location}`, employee: input.assignedTo });
  await notify(orgId, undefined, "New lead created", `${input.name} added to the pipeline`);
  revalidatePath("/leads"); revalidatePath("/");
  return toLead(data);
}

export async function moveLeadAction(id: string, stage: Lead["stage"]) {
  const { supabase, orgId } = await org();
  if (!orgId) return;
  await supabase.from("leads").update({ stage }).eq("id", id);
  revalidatePath("/leads"); revalidatePath("/");
}

export async function createPropertyAction(input: Omit<Property, "id" | "image">) {
  const { supabase, orgId } = await org();
  if (!orgId) return null;
  const covers = ["from-indigo-500 to-blue-500","from-emerald-500 to-teal-500","from-amber-500 to-orange-500","from-rose-500 to-pink-500","from-violet-500 to-purple-500","from-sky-500 to-cyan-500"];
  const { data } = await supabase.from("properties").insert({
    org_id: orgId, name: input.name, builder: input.builder, city: input.city, area: input.area,
    type: input.type, carpet_area: input.carpetArea, furnishing: input.furnishing, price: input.price,
    price_type: input.priceType, parking: input.parking, status: input.status,
    image: covers[Math.floor(Math.random() * covers.length)],
  }).select().single();
  if (!data) return null;
  await notify(orgId, undefined, "Property added", `${input.name} added to inventory`);
  revalidatePath("/properties");
  return toProperty(data);
}

export async function createBookingAction(input: Omit<Booking, "id" | "status" | "employee">) {
  const { supabase, orgId, name } = await org();
  if (!orgId) return null;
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

export async function markAllReadAction() {
  const { supabase, orgId } = await org();
  if (!orgId) return;
  await supabase.from("notifications").update({ read: true }).eq("read", false);
}
