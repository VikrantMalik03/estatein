"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Create a real team member: provisions a confirmed auth user, then attaches
 * their profile to the caller's organization. Returns a temp password to share.
 */
export async function createEmployeeAction(input: {
  name: string;
  email: string;
  role: "super_admin" | "manager" | "employee";
  department: string;
}) {
  // 1. Who is calling, and what org are they in?
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false as const, error: "Not signed in" };
  const { data: me } = await supabase
    .from("profiles")
    .select("org_id")
    .eq("id", user.id)
    .single();
  if (!me?.org_id) return { ok: false as const, error: "No organization" };

  const admin = createAdminClient();
  const tempPassword = `Welcome@${Math.floor(1000 + Math.random() * 9000)}`;

  // 2. Create the confirmed auth user (fires the signup trigger → stray org).
  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email: input.email,
    password: tempPassword,
    email_confirm: true,
    user_metadata: { full_name: input.name },
  });
  if (createErr || !created?.user) {
    return { ok: false as const, error: createErr?.message ?? "Could not create user" };
  }

  // 3. Move their profile into the caller's org, then drop the stray org.
  const { data: prof } = await admin
    .from("profiles")
    .select("id, org_id")
    .eq("id", created.user.id)
    .single();
  const strayOrg = prof?.org_id;

  await admin
    .from("profiles")
    .update({ org_id: me.org_id, full_name: input.name, role: input.role, department: input.department })
    .eq("id", created.user.id);

  if (strayOrg && strayOrg !== me.org_id) {
    await admin.from("organizations").delete().eq("id", strayOrg);
  }

  revalidatePath("/employees");
  return { ok: true as const, tempPassword };
}

/** Resolve the caller's user id + org (used to authorize employee edits). */
async function caller() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: me } = await supabase.from("profiles").select("org_id").eq("id", user.id).single();
  if (!me?.org_id) return null;
  return { userId: user.id, orgId: me.org_id };
}

/** Update a teammate's name / role / department (admin client bypasses RLS). */
export async function updateEmployeeAction(id: string, input: {
  name: string;
  role: "super_admin" | "manager" | "employee";
  department: string;
}) {
  const me = await caller();
  if (!me) return { ok: false as const, error: "Not signed in" };

  const admin = createAdminClient();
  // Only allow editing a profile inside the caller's own org.
  const { data: target } = await admin.from("profiles").select("org_id").eq("id", id).single();
  if (!target || target.org_id !== me.orgId) return { ok: false as const, error: "Not allowed" };

  await admin.from("profiles")
    .update({ full_name: input.name, role: input.role, department: input.department })
    .eq("id", id);
  revalidatePath("/employees");
  return { ok: true as const };
}

/** Delete a teammate: removes the auth user (profile cascades). Can't delete yourself. */
export async function deleteEmployeeAction(id: string) {
  const me = await caller();
  if (!me) return { ok: false as const, error: "Not signed in" };
  if (id === me.userId) return { ok: false as const, error: "You can't delete your own account" };

  const admin = createAdminClient();
  const { data: target } = await admin.from("profiles").select("org_id").eq("id", id).single();
  if (!target || target.org_id !== me.orgId) return { ok: false as const, error: "Not allowed" };

  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) return { ok: false as const, error: error.message };
  revalidatePath("/employees");
  return { ok: true as const };
}
