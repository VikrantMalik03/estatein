import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind classes safely (conditional + de-duplicated). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Round to ≤2 decimals and drop trailing zeros (e.g. 48 -> "48", 3.4 -> "3.4"). */
function trim(n: number) {
  return String(Math.round(n * 100) / 100);
}

/** Group an integer using the Indian system (e.g. 4800000 -> "48,00,000"). */
function groupIndian(n: number) {
  const s = Math.round(n).toString();
  if (s.length <= 3) return s;
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3);
  return rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + "," + last3;
}

/**
 * Format a number as Indian Rupees using the Indian numbering system
 * (e.g. ₹48L for 48,00,000 and ₹3.4Cr for 3,40,00,000).
 *
 * Implemented without `Intl` compact notation on purpose: Node and the
 * browser ship different ICU versions, which would otherwise produce a
 * server/client hydration mismatch (₹48.00L vs ₹48L).
 */
export function formatINR(value: number, compact = true) {
  const sign = value < 0 ? "-" : "";
  const v = Math.abs(value);
  if (!compact) return `${sign}₹${groupIndian(v)}`;
  if (v >= 1e7) return `${sign}₹${trim(v / 1e7)}Cr`;
  if (v >= 1e5) return `${sign}₹${trim(v / 1e5)}L`;
  if (v >= 1e3) return `${sign}₹${trim(v / 1e3)}K`;
  return `${sign}₹${trim(v)}`;
}

/** Format a date string (YYYY-MM-DD) as e.g. "12 Jun 2026". */
export function formatDate(iso: string) {
  return new Date(iso + "T00:00:00").toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

/** Today's date as YYYY-MM-DD. */
export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

/** Initials from a full name, e.g. "Priya Sharma" -> "PS". */
export function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/** Short unique-ish id for client-created records. */
export function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

/** Human "x min ago" style label from an ISO timestamp. */
export function relativeTime(iso?: string) {
  if (!iso) return "";
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} hr ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}
