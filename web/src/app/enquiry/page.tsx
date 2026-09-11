"use client";

import { useState } from "react";
import { Building2, CheckCircle2, Loader2 } from "lucide-react";

const TIMELINES = ["Immediate", "Within 1 month", "1–3 months", "Flexible"];

export default function EnquiryPage() {
  const [f, setF] = useState({
    name: "", company: "", email: "", mobile: "",
    seatsRequired: "", budget: "", preferredLocation: "",
    moveInTimeline: "Within 1 month", message: "",
  });
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));
  const valid = f.name.trim() && /^\S+@\S+\.\S+$/.test(f.email) && Number(f.seatsRequired) > 0;

  const submit = async () => {
    setState("sending");
    setError("");
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: f.name.trim(),
          company: f.company.trim(),
          email: f.email.trim(),
          mobile: f.mobile.trim(),
          seatsRequired: Number(f.seatsRequired),
          budget: Number(f.budget) || 0,
          preferredLocation: f.preferredLocation.trim(),
          moveInTimeline: f.moveInTimeline,
          message: f.message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Something went wrong");
      setState("done");
    } catch (e) {
      setState("error");
      setError(e instanceof Error ? e.message : "Something went wrong");
    }
  };

  if (state === "done") {
    return (
      <Shell>
        <div className="py-6 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
          <h1 className="mt-4 text-xl font-semibold text-slate-900">Thank you, {f.name.split(" ")[0]}!</h1>
          <p className="mt-2 text-sm text-slate-600">
            We&apos;ve received your requirement and a tailored proposal with our best-matching
            spaces is on its way to <strong>{f.email}</strong> — usually within a couple of minutes.
          </p>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <h1 className="text-xl font-semibold text-slate-900">Find your workspace</h1>
      <p className="mt-1 text-sm text-slate-500">
        Tell us what you need and we&apos;ll email you a tailored proposal within minutes.
      </p>

      <div className="mt-6 space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Your name *">
            <Input value={f.name} onChange={(v) => set("name", v)} placeholder="Rohan Gupta" />
          </Field>
          <Field label="Company">
            <Input value={f.company} onChange={(v) => set("company", v)} placeholder="Acme Pvt Ltd" />
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Email *">
            <Input value={f.email} onChange={(v) => set("email", v)} placeholder="you@company.com" type="email" />
          </Field>
          <Field label="Mobile">
            <Input value={f.mobile} onChange={(v) => set("mobile", v)} placeholder="+91 98XXX XXXXX" />
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Seats required *">
            <Input value={f.seatsRequired} onChange={(v) => set("seatsRequired", v)} placeholder="10" type="number" />
          </Field>
          <Field label="Monthly budget (₹)">
            <Input value={f.budget} onChange={(v) => set("budget", v)} placeholder="95000" type="number" />
          </Field>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Preferred location">
            <Input value={f.preferredLocation} onChange={(v) => set("preferredLocation", v)} placeholder="Noida / Sector 16" />
          </Field>
          <Field label="Move-in timeline">
            <select
              value={f.moveInTimeline}
              onChange={(e) => set("moveInTimeline", e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
            >
              {TIMELINES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Anything specific?">
          <textarea
            value={f.message}
            onChange={(e) => set("message", e.target.value)}
            rows={3}
            placeholder="Private cabin, parking, near metro…"
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
          />
        </Field>

        {state === "error" && (
          <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</p>
        )}

        <button
          onClick={submit}
          disabled={!valid || state === "sending"}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {state === "sending" ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {state === "sending" ? "Sending…" : "Get my proposal"}
        </button>
      </div>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-white">
            <Building2 className="h-5 w-5" />
          </span>
          <span className="text-base font-semibold text-slate-900">Supremework Coworking</span>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-slate-500">{label}</span>
      {children}
    </label>
  );
}

function Input({
  value, onChange, placeholder, type = "text",
}: { value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return (
    <input
      type={type}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 placeholder:text-slate-400 focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-100"
    />
  );
}
