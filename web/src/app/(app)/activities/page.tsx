"use client";

import {
  Phone,
  Mail,
  CalendarCheck,
  MapPin,
  Sparkles,
  Users,
  Handshake,
  type LucideIcon,
} from "lucide-react";
import { Card, Avatar, PageHeader } from "@/components/ui";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import type { Activity } from "@/lib/data";

const config: Record<Activity["type"], { icon: LucideIcon; tint: string }> = {
  Call: { icon: Phone, tint: "bg-sky-100 text-sky-600" },
  Email: { icon: Mail, tint: "bg-brand-100 text-brand-600" },
  Meeting: { icon: CalendarCheck, tint: "bg-amber-100 text-amber-600" },
  "Site Visit": { icon: MapPin, tint: "bg-emerald-100 text-emerald-600" },
  AI: { icon: Sparkles, tint: "bg-violet-100 text-violet-600" },
  Lead: { icon: Users, tint: "bg-indigo-100 text-indigo-600" },
  Deal: { icon: Handshake, tint: "bg-teal-100 text-teal-600" },
};

export default function ActivitiesPage() {
  const { activities } = useStore();

  return (
    <>
      <PageHeader
        title="Activity Timeline"
        subtitle="Every call, email, meeting, and visit — captured automatically."
      />

      <Card className="p-6">
        <ol className="relative space-y-6 border-l border-slate-200 pl-6">
          {activities.map((a) => {
            const { icon: Icon, tint } = config[a.type] ?? config.Lead;
            return (
              <li key={a.id} className="relative">
                <span
                  className={cn(
                    "absolute -left-[2.1rem] flex h-7 w-7 items-center justify-center rounded-full ring-4 ring-white",
                    tint
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-slate-900">{a.title}</p>
                  <span className="text-xs text-slate-400">{a.time}</span>
                </div>
                <p className="mt-0.5 text-sm text-slate-500">{a.detail}</p>
                <div className="mt-2 flex items-center gap-2">
                  <Avatar name={a.employee} className="h-5 w-5 text-[9px]" />
                  <span className="text-xs text-slate-500">{a.employee}</span>
                </div>
              </li>
            );
          })}
        </ol>
      </Card>
    </>
  );
}
