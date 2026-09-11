/**
 * Enquiry pipeline (server-only).
 *
 * Flow: client requirement -> create/lookup lead -> match top-3 spaces ->
 * draft a pre-written proposal -> send via Resend -> persist status, email,
 * activity & notification. Shared by the public /api/enquiry route (immediate,
 * well within 2 minutes) and the /api/cron retry sweep.
 */
import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "./supabase/admin";
import { toProperty } from "./map";
import { topPicks } from "./matching";
import { buildProposal, type ProposalConfig } from "./email/proposal";
import { sendEmail } from "./email/send";

export type EnquiryInput = {
  name: string;
  email: string;
  mobile?: string;
  company?: string;
  seatsRequired: number;
  budget?: number;
  preferredLocation?: string;
  moveInTimeline?: string;
  message?: string;
  source?: "Website" | "Email" | "Manual";
};

export type EnquiryResult = {
  ok: boolean;
  leadId?: string;
  proposalStatus?: "Sent" | "Pending" | "Failed";
  picks?: string[];
  error?: string;
};

/** The org that owns the inventory. Set ENQUIRY_ORG_ID to pin it explicitly. */
export async function resolveOrgId(admin: SupabaseClient): Promise<string | null> {
  if (process.env.ENQUIRY_ORG_ID) return process.env.ENQUIRY_ORG_ID;
  const { data } = await admin
    .from("organizations")
    .select("id")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  return data?.id ?? null;
}

function configFor(contactName: string, contactPhone: string): ProposalConfig {
  return {
    companyName: process.env.COMPANY_NAME || "Supremework Coworking",
    website: process.env.COMPANY_WEBSITE || "https://supremework.com",
    contactName: contactName || process.env.CONTACT_NAME || "Anuj Kashyap",
    contactPhone: contactPhone || process.env.CONTACT_PHONE || "8826250824",
    contactEmail: process.env.EMAIL_REPLY_TO || process.env.CONTACT_EMAIL || "sa@blockland.ae",
  };
}

/** Run matching + draft + send for a lead row that already exists. */
export async function processEnquiry(
  admin: SupabaseClient,
  orgId: string,
  lead: {
    id: string;
    name: string;
    email: string;
    seats_required: number;
    budget: number;
    preferred_location: string;
    move_in_timeline: string;
  }
): Promise<EnquiryResult> {
  const { data: spaceRows } = await admin.from("properties").select("*").eq("org_id", orgId);
  const spaces = (spaceRows ?? []).map(toProperty);

  const picks = topPicks(spaces, {
    seatsRequired: lead.seats_required,
    budget: Number(lead.budget) || 0,
    preferredLocation: lead.preferred_location || "",
  });

  const pickNames = picks.map((p) => p.space.name);

  // No inventory can serve this enquiry — keep it Pending and alert staff.
  if (picks.length === 0) {
    await admin.from("leads").update({ proposal_status: "Pending", proposed_spaces: [] }).eq("id", lead.id);
    await admin.from("notifications").insert({
      org_id: orgId, title: "Enquiry needs attention",
      detail: `No available space matches ${lead.name}'s request (${lead.seats_required} seats).`, read: false,
    });
    return { ok: false, leadId: lead.id, proposalStatus: "Pending", picks: [], error: "No matching space" };
  }

  const cfg = configFor(picks[0].space.contactName, picks[0].space.contactPhone);
  const { subject, html, text } = buildProposal(
    {
      name: lead.name,
      seatsRequired: lead.seats_required,
      budget: Number(lead.budget) || 0,
      preferredLocation: lead.preferred_location || "",
      moveInTimeline: lead.move_in_timeline || "",
    },
    picks,
    cfg
  );

  const send = await sendEmail({ to: lead.email, subject, html, text });

  // Not configured -> save as draft + Pending (cron will send once keys added).
  // Configured but failed -> Failed (cron retries).
  const status: "Sent" | "Pending" | "Failed" = send.ok
    ? "Sent"
    : send.error?.includes("not configured")
      ? "Pending"
      : "Failed";

  const nowIso = new Date().toISOString();
  await admin
    .from("leads")
    .update({
      proposal_status: status,
      proposed_spaces: pickNames,
      proposal_sent_at: send.ok ? nowIso : null,
      ...(send.ok ? { stage: "Proposal Sent" } : {}),
      last_contact: nowIso.slice(0, 10),
    })
    .eq("id", lead.id);

  await admin.from("emails").insert({
    org_id: orgId, lead_id: lead.id,
    direction: send.ok ? "outbound" : "draft",
    subject, body: text,
  });

  await admin.from("activities").insert({
    org_id: orgId, type: "Email",
    title: send.ok ? "Proposal sent automatically" : "Proposal drafted",
    detail: `${lead.name} · ${pickNames.join(", ")}`,
    employee: "System",
  });

  await admin.from("notifications").insert({
    org_id: orgId,
    title: send.ok ? "Proposal sent" : "Proposal needs sending",
    detail: send.ok
      ? `Sent ${pickNames.length} picks to ${lead.name}`
      : `Draft saved for ${lead.name}${send.error ? ` (${send.error})` : ""}`,
    read: false,
  });

  return { ok: send.ok, leadId: lead.id, proposalStatus: status, picks: pickNames, error: send.error };
}

/** End-to-end: insert the lead, then immediately draft + send the proposal. */
export async function handleEnquiry(input: EnquiryInput): Promise<EnquiryResult> {
  const admin = createAdminClient();
  const orgId = await resolveOrgId(admin);
  if (!orgId) return { ok: false, error: "No organization configured" };

  const { data: lead, error } = await admin
    .from("leads")
    .insert({
      org_id: orgId,
      name: input.name,
      company: input.company ?? null,
      email: input.email,
      mobile: input.mobile ?? "",
      seats_required: input.seatsRequired,
      budget: input.budget ?? 0,
      preferred_location: input.preferredLocation ?? "",
      move_in_timeline: input.moveInTimeline ?? "",
      message: input.message ?? "",
      stage: "New",
      source: input.source ?? "Website",
      assigned_to: "",
      proposal_status: "Pending",
    })
    .select("*")
    .single();

  if (error || !lead) return { ok: false, error: error?.message || "Could not save enquiry" };

  const result = await processEnquiry(admin, orgId, lead);
  return { ...result, leadId: lead.id };
}

/** Retry sweep: (re)process every lead whose proposal is still Pending/Failed. */
export async function processPendingEnquiries(): Promise<{ processed: number; sent: number }> {
  const admin = createAdminClient();
  const orgId = await resolveOrgId(admin);
  if (!orgId) return { processed: 0, sent: 0 };

  const { data: pending } = await admin
    .from("leads")
    .select("*")
    .eq("org_id", orgId)
    .in("proposal_status", ["Pending", "Failed"])
    .eq("source", "Website");

  let sent = 0;
  for (const lead of pending ?? []) {
    const r = await processEnquiry(admin, orgId, lead);
    if (r.ok) sent++;
  }
  return { processed: (pending ?? []).length, sent };
}
