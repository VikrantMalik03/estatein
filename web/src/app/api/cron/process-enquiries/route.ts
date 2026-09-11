import { NextResponse, type NextRequest } from "next/server";
import { processPendingEnquiries } from "@/lib/enquiry";

export const dynamic = "force-dynamic";

/**
 * Safety-net sweep that (re)sends any proposal still Pending/Failed — e.g. if
 * the immediate send failed or email keys were added after the enquiry came in.
 * Schedule it every minute (Vercel cron, GitHub Action, or any pinger) so every
 * enquiry is answered within the 2-minute target even if the first attempt fails.
 *
 * Protect it: set CRON_SECRET and send it as `x-cron-secret` or `?secret=`.
 */
async function run(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const provided =
      request.headers.get("x-cron-secret") ||
      request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ||
      new URL(request.url).searchParams.get("secret");
    if (provided !== secret) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
  }
  const result = await processPendingEnquiries();
  return NextResponse.json({ ok: true, ...result });
}

export async function GET(request: NextRequest) {
  return run(request);
}
export async function POST(request: NextRequest) {
  return run(request);
}
