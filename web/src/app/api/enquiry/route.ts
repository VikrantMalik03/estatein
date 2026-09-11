import { NextResponse, type NextRequest } from "next/server";
import { handleEnquiry } from "@/lib/enquiry";

export const dynamic = "force-dynamic";

/**
 * Public endpoint for the website enquiry form.
 * Creates the lead, matches the inventory, and sends the proposal immediately
 * (well within the 2-minute target). Whitelisted in src/lib/supabase/proxy.ts.
 */
export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim();
  const seatsRequired = Number(body.seatsRequired ?? 0);

  if (!name || !email || !/^\S+@\S+\.\S+$/.test(email) || seatsRequired <= 0) {
    return NextResponse.json(
      { ok: false, error: "Name, a valid email, and seats required are mandatory." },
      { status: 400 }
    );
  }

  const result = await handleEnquiry({
    name,
    email,
    mobile: body.mobile ? String(body.mobile) : undefined,
    company: body.company ? String(body.company) : undefined,
    seatsRequired,
    budget: body.budget ? Number(body.budget) : 0,
    preferredLocation: body.preferredLocation ? String(body.preferredLocation) : undefined,
    moveInTimeline: body.moveInTimeline ? String(body.moveInTimeline) : undefined,
    message: body.message ? String(body.message) : undefined,
    source: "Website",
  });

  // We always accept the enquiry; proposalStatus tells the client what happened.
  return NextResponse.json(
    {
      ok: true,
      leadId: result.leadId,
      proposalStatus: result.proposalStatus ?? "Pending",
      picks: result.picks ?? [],
    },
    { status: result.leadId ? 200 : 500 }
  );
}
