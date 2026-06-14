"use client";

import { useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { Card, Badge, Avatar, PageHeader, Button, ConfirmModal } from "@/components/ui";
import { useStore } from "@/lib/store";
import { useAuthUser } from "@/lib/auth-context";
import type { Employee } from "@/lib/data";

const roleStyles: Record<string, string> = {
  "Super Admin": "bg-violet-100 text-violet-700",
  Manager: "bg-brand-100 text-brand-700",
  Employee: "bg-slate-100 text-slate-600",
};

export default function EmployeesPage() {
  const { employees, openModal, deleteEmployee } = useStore();
  const authUser = useAuthUser();
  const [confirming, setConfirming] = useState<Employee | null>(null);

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
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400">
                <th className="px-5 py-3 font-medium">Name</th>
                <th className="px-5 py-3 font-medium">Role</th>
                <th className="px-5 py-3 font-medium">Department</th>
                <th className="px-5 py-3 font-medium">Leads</th>
                <th className="px-5 py-3 font-medium">Deals</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 text-right font-medium">Actions</th>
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
                  <td className="px-5 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => openModal("employee", e)}
                        className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                        aria-label="Edit employee"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setConfirming(e)}
                        disabled={e.email === authUser.email}
                        title={e.email === authUser.email ? "You can't delete your own account" : "Delete employee"}
                        className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-slate-400"
                        aria-label="Delete employee"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {confirming && (
        <ConfirmModal
          title="Delete employee?"
          message={`This permanently removes ${confirming.name}'s account and login access.`}
          onConfirm={() => { deleteEmployee(confirming.id); setConfirming(null); }}
          onClose={() => setConfirming(null)}
        />
      )}
    </>
  );
}
