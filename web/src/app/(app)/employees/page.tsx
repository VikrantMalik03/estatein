"use client";

import { Plus } from "lucide-react";
import { Card, Badge, Avatar, PageHeader, Button } from "@/components/ui";
import { useStore } from "@/lib/store";

const roleStyles: Record<string, string> = {
  "Super Admin": "bg-violet-100 text-violet-700",
  Manager: "bg-brand-100 text-brand-700",
  Employee: "bg-slate-100 text-slate-600",
};

export default function EmployeesPage() {
  const { employees, openModal } = useStore();

  return (
    <>
      <PageHeader
        title="Employees"
        subtitle="Your team, their roles, and their performance at a glance."
        actions={
          <Button onClick={() => openModal("employee")}>
            <Plus className="h-4 w-4" />
            Add Employee
          </Button>
        }
      />

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400">
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Role</th>
                <th className="px-5 py-3 font-medium">Department</th>
                <th className="px-5 py-3 font-medium">Leads</th>
                <th className="px-5 py-3 font-medium">Deals</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {employees.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar name={e.name} />
                      <div>
                        <p className="font-medium text-slate-900">{e.name}</p>
                        <p className="text-xs text-slate-400">{e.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge className={roleStyles[e.role]}>{e.role}</Badge>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">{e.department}</td>
                  <td className="px-5 py-3.5 text-slate-600">{e.leads}</td>
                  <td className="px-5 py-3.5 font-medium text-slate-900">{e.deals}</td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                      <span className={e.status === "Active" ? "h-2 w-2 rounded-full bg-emerald-500" : "h-2 w-2 rounded-full bg-slate-300"} />
                      {e.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
