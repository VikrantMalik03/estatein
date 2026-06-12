"use server";

import { revalidatePath } from "next/cache";
import * as leadsDb from "@/lib/db/leads";
import type { Lead } from "@/lib/data";

/**
 * Server Actions — the write side of the Next.js backend.
 * Pages will call these once migrated off the demo store.
 */

export async function createLeadAction(input: {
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
  await leadsDb.createLead(input);
  revalidatePath("/leads");
  revalidatePath("/");
}

export async function moveLeadAction(id: string, stage: Lead["stage"]) {
  await leadsDb.updateLeadStage(id, stage);
  revalidatePath("/leads");
}
