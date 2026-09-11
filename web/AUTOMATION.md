# Supremework — Database & Auto-Proposal Automation

This app was pivoted from a residential brokerage to **Supremework Coworking**:
an inventory of coworking locations sold by the seat, with inbound client
enquiries that are auto-matched to the best spaces and answered with a
pre-drafted proposal email — automatically, within ~2 minutes.

## 1. One-time database setup

The live Supabase project still has the old residential schema + demo data.
Migrate it to the coworking model:

1. Open **Supabase → SQL Editor**.
2. (Only if `setup.sql` was never run) run `supabase/setup.sql`.
3. Run `supabase/coworking.sql` — reshapes `properties` (seats/occupancy/
   price-per-seat/amenities/contact) and `leads` (seats required, timeline,
   proposal status), and drops the residential columns + `lead_requirements`.

Then seed the real inventory and remove all dummy data:

```bash
cd RealState/web
# the corporate SSL proxy needs this flag for Node's fetch to reach Supabase
NODE_TLS_REJECT_UNAUTHORIZED=0 node scripts/setup-backend.mjs
```

This wipes the org's operational tables and inserts the single real record from
`supremework inventory.xlsx` (Supremework Coworking, Noida — 337 seats, 64
occupied, ₹9,500+GST/seat). Owner login: `sa@blockland.ae` / `Supremework@2026`.

> Add more locations any time from the **Inventory** page → **Add Space**, or by
> editing the seed. Matching ranks the top 3 across all locations.

## 2. Email auto-send setup

Set these in `.env.local` (see `.env.example`):

| Var | Purpose |
|-----|---------|
| `RESEND_API_KEY` | Resend API key (https://resend.com) |
| `EMAIL_FROM` | Verified sender, e.g. `"Supremework <hello@yourdomain.com>"` |
| `EMAIL_REPLY_TO` | Reply-to (default `sa@blockland.ae`) |
| `COMPANY_NAME`, `COMPANY_WEBSITE` | Shown in the proposal |
| `CONTACT_NAME`, `CONTACT_PHONE` | Fallback contact person (per-space contact wins) |
| `CRON_SECRET` | Guards the retry sweep |
| `ENQUIRY_ORG_ID` | Optional — pins which org owns the inventory |

Until `RESEND_API_KEY` + `EMAIL_FROM` are set, proposals are **drafted and
saved** (status `Pending`, body stored in the `emails` table) instead of sent.

## 3. How the flow works

```
Client fills /enquiry  ─▶  POST /api/enquiry
                            ├─ insert lead (source = Website)
                            ├─ rank inventory (lib/matching.ts) → top 3
                            ├─ build proposal (lib/email/proposal.ts)
                            │    • requirement recap
                            │    • top-3 spaces (seats, ₹/seat, amenities, metro)
                            │    • website link + contact person (Anuj Kashyap)
                            ├─ send via Resend (lib/email/send.ts)
                            └─ update lead → Proposal Sent, log email/activity/notif
```

- **Public form:** `/enquiry` (no login needed).
- **Immediate send:** the API answers in seconds — comfortably under 2 minutes.
- **Safety net (the 2-minute guarantee):** schedule
  `GET /api/cron/process-enquiries` every minute to (re)send anything still
  `Pending`/`Failed` (e.g. first attempt failed, or keys added later). Send the
  secret as header `x-cron-secret: <CRON_SECRET>` or `?secret=<CRON_SECRET>`.

  Example (Vercel `vercel.json`):
  ```json
  { "crons": [{ "path": "/api/cron/process-enquiries?secret=YOUR_SECRET", "schedule": "* * * * *" }] }
  ```

- **Leads page:** lists every enquiry with full client details — name, company,
  email, mobile, seats, budget, location, timeline, source, stage, proposal
  status, and the spaces that were proposed.

## 4. Editing the proposal copy

The email is templated in `src/lib/email/proposal.ts` (subject, HTML, text).
Edit there; it is personalised per enquiry automatically.
