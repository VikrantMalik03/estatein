/**
 * Pre-drafted proposal email builder.
 *
 * Produces a subject + HTML + plain-text body from a client requirement and the
 * top matched spaces. The copy is templated (edit it here) and personalised per
 * enquiry — the company website link and the contact person are always included.
 */
import type { ScoredSpace } from "../matching";
import { formatINR } from "../utils";

export type ProposalConfig = {
  companyName: string;
  website: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
};

export type ProposalEnquiry = {
  name: string;
  seatsRequired: number;
  budget: number;
  preferredLocation: string;
  moveInTimeline: string;
};

function firstName(name: string) {
  return name.trim().split(/\s+/)[0] || "there";
}

export function buildProposal(
  enquiry: ProposalEnquiry,
  picks: ScoredSpace[],
  cfg: ProposalConfig
): { subject: string; html: string; text: string } {
  const where = enquiry.preferredLocation || picks[0]?.space.city || "your preferred location";
  const subject = `Your coworking proposal — ${enquiry.seatsRequired} seat${
    enquiry.seatsRequired === 1 ? "" : "s"
  } in ${where}`;

  // ---- plain text ----
  const lines: string[] = [];
  lines.push(`Hi ${firstName(enquiry.name)},`);
  lines.push("");
  lines.push(
    `Thank you for reaching out to ${cfg.companyName}. Based on your requirement of ` +
      `${enquiry.seatsRequired} seat(s)` +
      (enquiry.budget ? ` with a budget of around ${formatINR(enquiry.budget)}/month` : "") +
      (enquiry.preferredLocation ? ` in ${enquiry.preferredLocation}` : "") +
      (enquiry.moveInTimeline ? ` (move-in: ${enquiry.moveInTimeline})` : "") +
      `, here are our top ${picks.length} recommendation${picks.length === 1 ? "" : "s"}:`
  );
  lines.push("");
  picks.forEach((p, i) => {
    const s = p.space;
    lines.push(`${i + 1}. ${s.name} — ${s.sector}, ${s.city}`);
    lines.push(`   Address: ${s.address}`);
    lines.push(`   Available seats: ${s.vacantSeats} of ${s.totalSeats}`);
    lines.push(`   Price: ${formatINR(s.pricePerSeat)} ${s.priceNote} per seat / month`);
    if (enquiry.seatsRequired) {
      lines.push(
        `   Estimated for ${enquiry.seatsRequired} seat(s): ${formatINR(
          p.monthlyEstimate
        )} ${s.priceNote}/month`
      );
    }
    if (s.distanceFromMetro) lines.push(`   Metro: ${s.distanceFromMetro}`);
    if (s.amenities.length) lines.push(`   Amenities: ${s.amenities.join(", ")}`);
    lines.push("");
  });
  lines.push(`See more and book a visit: ${cfg.website}`);
  lines.push("");
  lines.push("I'd be happy to arrange a tour or answer any questions.");
  lines.push("");
  lines.push("Warm regards,");
  lines.push(cfg.contactName);
  lines.push(`${cfg.companyName}`);
  if (cfg.contactPhone) lines.push(`Phone: ${cfg.contactPhone}`);
  if (cfg.contactEmail) lines.push(`Email: ${cfg.contactEmail}`);
  lines.push(cfg.website);
  const text = lines.join("\n");

  // ---- html ----
  const card = (p: ScoredSpace, i: number) => {
    const s = p.space;
    return `
      <tr><td style="padding:12px 0;border-bottom:1px solid #eef2f7;">
        <div style="font-weight:600;color:#0f172a;font-size:15px;">${i + 1}. ${s.name}</div>
        <div style="color:#64748b;font-size:13px;margin:2px 0 8px;">${s.sector}, ${s.city} · ${s.address}</div>
        <table style="font-size:13px;color:#334155;" cellpadding="0" cellspacing="0">
          <tr><td style="padding:1px 16px 1px 0;color:#64748b;">Available seats</td><td style="font-weight:600;">${s.vacantSeats} of ${s.totalSeats}</td></tr>
          <tr><td style="padding:1px 16px 1px 0;color:#64748b;">Price / seat</td><td style="font-weight:600;">${formatINR(s.pricePerSeat)} ${s.priceNote} / month</td></tr>
          ${enquiry.seatsRequired ? `<tr><td style="padding:1px 16px 1px 0;color:#64748b;">Estimate (${enquiry.seatsRequired} seats)</td><td style="font-weight:600;">${formatINR(p.monthlyEstimate)} ${s.priceNote} / month</td></tr>` : ""}
          ${s.distanceFromMetro ? `<tr><td style="padding:1px 16px 1px 0;color:#64748b;">Metro</td><td>${s.distanceFromMetro}</td></tr>` : ""}
        </table>
        ${s.amenities.length ? `<div style="margin-top:8px;color:#475569;font-size:12px;">${s.amenities.map((a) => `<span style="display:inline-block;background:#f1f5f9;border-radius:6px;padding:2px 8px;margin:2px 4px 2px 0;">${a}</span>`).join("")}</div>` : ""}
      </td></tr>`;
  };

  const html = `
  <div style="font-family:Inter,Arial,sans-serif;max-width:600px;margin:0 auto;color:#0f172a;">
    <p style="font-size:15px;">Hi ${firstName(enquiry.name)},</p>
    <p style="font-size:14px;color:#334155;line-height:1.6;">
      Thank you for reaching out to <strong>${cfg.companyName}</strong>. Based on your requirement of
      <strong>${enquiry.seatsRequired} seat${enquiry.seatsRequired === 1 ? "" : "s"}</strong>${
        enquiry.budget ? ` with a budget of around <strong>${formatINR(enquiry.budget)}/month</strong>` : ""
      }${enquiry.preferredLocation ? ` in <strong>${enquiry.preferredLocation}</strong>` : ""}${
        enquiry.moveInTimeline ? ` (move-in: ${enquiry.moveInTimeline})` : ""
      }, here are our top ${picks.length} recommendation${picks.length === 1 ? "" : "s"}:
    </p>
    <table width="100%" cellpadding="0" cellspacing="0">${picks.map(card).join("")}</table>
    <p style="margin:20px 0;">
      <a href="${cfg.website}" style="background:#4f46e5;color:#fff;text-decoration:none;padding:10px 18px;border-radius:8px;font-size:14px;font-weight:600;">Explore &amp; book a visit</a>
    </p>
    <p style="font-size:14px;color:#334155;">I'd be happy to arrange a tour or answer any questions.</p>
    <div style="margin-top:24px;padding-top:16px;border-top:1px solid #eef2f7;font-size:13px;color:#475569;">
      <div style="font-weight:600;color:#0f172a;">${cfg.contactName}</div>
      <div>${cfg.companyName}</div>
      ${cfg.contactPhone ? `<div>Phone: <a href="tel:${cfg.contactPhone}" style="color:#4f46e5;">${cfg.contactPhone}</a></div>` : ""}
      ${cfg.contactEmail ? `<div>Email: <a href="mailto:${cfg.contactEmail}" style="color:#4f46e5;">${cfg.contactEmail}</a></div>` : ""}
      <div><a href="${cfg.website}" style="color:#4f46e5;">${cfg.website}</a></div>
    </div>
  </div>`;

  return { subject, html, text };
}
