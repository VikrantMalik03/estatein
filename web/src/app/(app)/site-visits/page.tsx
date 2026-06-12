"use client";

import { Plus, MapPin, Clock, User } from "lucide-react";
import { Card, Avatar, PageHeader, Button, Badge } from "@/components/ui";
import { useStore } from "@/lib/store";
import { formatDate } from "@/lib/utils";

export default function SiteVisitsPage() {
  const { siteVisits, openModal } = useStore();

  const sorted = [...siteVisits].sort((a, b) =>
    (a.date + a.time).localeCompare(b.date + b.time)
  );

  return (
    <>
      <PageHeader
        title="Site Visits"
        subtitle="Scheduled property visits with reminders for your team."
        actions={
          <Button onClick={() => openModal("visit")}>
            <Plus className="h-4 w-4" />
            Schedule Visit
          </Button>
        }
      />

      {sorted.length === 0 ? (
        <Card className="p-12 text-center text-sm text-slate-400">
          No site visits scheduled yet.
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {sorted.map((v) => (
            <Card key={v.id} className="p-5 transition-shadow hover:shadow-md">
              <div className="flex items-center justify-between">
                <Badge className="bg-brand-50 text-brand-700">{formatDate(v.date)}</Badge>
                <span className="text-xs text-slate-400">{v.id}</span>
              </div>
              <h3 className="mt-3 text-sm font-semibold text-slate-900">{v.property}</h3>
              <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5" />
                {v.area}
              </p>

              <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm">
                <p className="flex items-center gap-2 text-slate-600">
                  <Clock className="h-4 w-4 text-slate-400" />
                  {v.time}
                </p>
                <p className="flex items-center gap-2 text-slate-600">
                  <User className="h-4 w-4 text-slate-400" />
                  {v.client}
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <Avatar name={v.employee} className="h-6 w-6 text-[10px]" />
                  <span className="text-xs text-slate-500">{v.employee}</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
