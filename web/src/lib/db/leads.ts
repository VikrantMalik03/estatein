/**
 * Server-side data access for leads (Supabase).
 *
 * This is the pattern every entity will follow when we migrate the pages off
 * the demo store: read with a Server Component query, write with a Server
 * Action. Row-Level Security automatically scopes results to the caller's org.
 */
import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Lead } from "@/lib/data";

type LeadRow = {
  id: string;
  name: string;
  company: string | null;
  email: string;
  mobile: string;
  property_type: string;
  location: string;
  area: string;
  budget: number;
  purpose: Lead["purpose"];
  stage: Lead["stage"];
  source: Lead["source"];
  assigned_to: string;
  missing_info: string[] | null;
  created_at: string;
  last_contact: string;
};

/** Map a DB row (snake_case) to the UI's Lead shape (camelCase). */
function toLead(r: LeadRow): Lead {
  return {
    id: r.id,
    name: r.name,
    company: r.company ?? undefined,
    email: r.email,
    mobile: r.mobile,
    propertyType: r.property_type,
    location: r.location,
    area: r.area,
    budget: Number(r.budget),
    purpose: r.purpose,
    stage: r.stage,
    source: r.source,
    assignedTo: r.assigned_to,
    createdAt: r.created_at,
    lastContact: r.last_contact,
    missingInfo: r.missing_info ?? undefined,
  };
}

/** Fetch all leads for the signed-in user's organization. */
export async function getLeads(): Promise<Lead[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data as LeadRow[]).map(toLead);
}

/** Insert a lead. org_id is filled from the caller's profile via RLS default. */
export async function createLead(input: {
  name: string;
  email?: string;
  mobile?: string;
  propertyType: string;
  location: string;
  area?: string;
  budget?: number;
  purpose: Lead["purpose"];
  assignedTo: string;
}) {
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("org_id")
    .single();

  const { error } = await supabase.from("leads").insert({
    org_id: profile?.org_id,
    name: input.name,
    email: input.email ?? "",
    mobile: input.mobile ?? "",
    property_type: input.propertyType,
    location: input.location,
    area: input.area ?? "",
    budget: input.budget ?? 0,
    purpose: input.purpose,
    assigned_to: input.assignedTo,
  });
  if (error) throw error;
}

/** Move a lead to a new pipeline stage. */
export async function updateLeadStage(id: string, stage: Lead["stage"]) {
  const supabase = await createClient();
  const { error } = await supabase.from("leads").update({ stage }).eq("id", id);
  if (error) throw error;
}
