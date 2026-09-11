/**
 * Email delivery via Gmail SMTP (nodemailer).
 *
 * Configure in .env.local:
 *   GMAIL_USER=anujkashyap911@gmail.com
 *   GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx   ← 16-char Google App Password
 *   EMAIL_FROM="Supremework Coworking <anujkashyap911@gmail.com>"  (optional display name)
 *
 * Gmail requires an App Password (not your login password) when 2-Step
 * Verification is on: myaccount.google.com → Security → App Passwords.
 *
 * Without GMAIL_USER / GMAIL_APP_PASSWORD the call returns { ok: false } so
 * the caller records the proposal as Pending/draft instead of crashing.
 */
import nodemailer from "nodemailer";

export type SendResult = { ok: boolean; id?: string; error?: string };

export async function sendEmail(opts: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<SendResult> {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;

  if (!user || !pass) {
    return {
      ok: false,
      error: "Email not configured (GMAIL_USER / GMAIL_APP_PASSWORD missing)",
    };
  }

  // Gmail SMTP: the from address must match the authenticated account.
  const fromName = (process.env.EMAIL_FROM ?? "")
    .replace(/<[^>]*>/, "")
    .replace(/"/g, "")
    .trim();
  const from = fromName ? `"${fromName}" <${user}>` : user;

  try {
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 587,
      secure: false, // STARTTLS on port 587
      auth: { user, pass },
    });

    const info = await transporter.sendMail({
      from,
      to: opts.to,
      replyTo: process.env.EMAIL_REPLY_TO ?? user,
      subject: opts.subject,
      html: opts.html,
      text: opts.text,
    });

    return { ok: true, id: info.messageId };
  } catch (e) {
    return {
      ok: false,
      error: e instanceof Error ? e.message : "SMTP error",
    };
  }
}
