import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  toLead, toProperty, toDeal, toRoom, toBooking, toVisit, toActivity, toNotif, roleLabel,
  type Snapshot,
} from "@/lib/map";
import type { Employee } from "@/lib/data";

export type UserContext = { orgId: string; userId: string; name: string; email: string; role: string };

/** Resolve the signed-in user's org + identity (server-side, reliable). */
export async function getUserContext(supabase: SupabaseClient): Promise<UserContext | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from("profiles")
    .select("org_id, full_name, email, role")
    .eq("id", user.id)
    .single();
  if (!data) return null;
  return {
    orgId: data.org_id,
    userId: user.id,
    name: data.full_name || user.email?.split("@")[0] || "User",
    email: data.email || user.email || "",
    role: roleLabel[data.role] ?? "Employee",
  };
}

/** Load every collection for the org in one shot (server-side). */
export async function loadAll(supabase: SupabaseClient): Promise<Snapshot> {
  const [leadsR, propsR, roomsR, bookR, visitR, dealR, actR, notifR, profR] = await Promise.all([
    supabase.from("leads").select("*").order("created_at", { ascending: false }),
    supabase.from("properties").select("*").order("created_at", { ascending: false }),
    supabase.from("conference_rooms").select("*").order("building"),
    supabase.from("room_bookings").select("*"),
    supabase.from("site_visits").select("*"),
    supabase.from("deals").select("*").order("closing_date", { ascending: false }),
    supabase.from("activities").select("*").order("created_at", { ascending: false }),
    supabase.from("notifications").select("*").order("created_at", { ascending: false }),
    supabase.from("profiles").select("*"),
  ]);

  const leads = (leadsR.data ?? []).map(toLead);
  const deals = (dealR.data ?? []).map(toDeal);
  const employees: Employee[] = (profR.data ?? []).map((p) => ({
    id: p.id, name: p.full_name, role: roleLabel[p.role] ?? "Employee",
    department: p.department, email: p.email, status: p.status,
    leads: leads.filter((l) => l.assignedTo === p.full_name).length,
    deals: deals.filter((d) => d.employee === p.full_name && d.status === "Won").length,
  }));

  return {
    leads,
    properties: (propsR.data ?? []).map(toProperty),
    conferenceRooms: (roomsR.data ?? []).map(toRoom),
    bookings: (bookR.data ?? []).map(toBooking),
    siteVisits: (visitR.data ?? []).map(toVisit),
    deals,
    activities: (actR.data ?? []).map(toActivity),
    notifications: (notifR.data ?? []).map(toNotif),
    employees,
  };
}
