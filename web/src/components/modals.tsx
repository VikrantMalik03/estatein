"use client";

import { useState } from "react";
import { Modal, Field, Input, Select, Button } from "@/components/ui";
import { useStore } from "@/lib/store";
import type { Lead, Property, Employee, SiteVisit, Deal } from "@/lib/data";

const PROPERTY_STATUSES = ["Available", "Reserved", "Sold", "Leased"];

const PROPERTY_TYPES = ["Office", "Apartment", "Villa", "Retail", "Warehouse"];

/** Reads store.modal and renders the matching form. Mounted once in layout. */
export function Modals() {
  const store = useStore();
  if (store.modal === "lead") return <LeadForm />;
  if (store.modal === "property") return <PropertyForm />;
  if (store.modal === "employee") return <EmployeeForm />;
  if (store.modal === "visit") return <VisitForm />;
  if (store.modal === "deal") return <DealForm />;
  return null;
}

function LeadForm() {
  const { employees, closeModal, addLead, updateLead, modalData } = useStore();
  const editing = modalData as Lead | null;
  const [f, setF] = useState({
    name: editing?.name ?? "",
    email: editing?.email ?? "",
    mobile: editing?.mobile ?? "",
    propertyType: editing?.propertyType ?? "Office",
    location: editing?.location ?? "",
    area: editing?.area ?? "",
    budget: editing ? String(editing.budget) : "",
    purpose: editing?.purpose ?? "Lease",
    assignedTo: editing?.assignedTo ?? employees[0]?.name ?? "",
  });
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));
  const valid = f.name.trim() && f.location.trim() && f.assignedTo;

  return (
    <Modal
      title={editing ? "Edit Lead" : "New Lead"}
      subtitle={editing ? "Update this lead's details" : "Capture an inquiry into the pipeline"}
      onClose={closeModal}
      footer={
        <>
          <Button variant="secondary" onClick={closeModal}>
            Cancel
          </Button>
          <Button
            disabled={!valid}
            onClick={() => {
              const payload = {
                name: f.name.trim(),
                email: f.email.trim(),
                mobile: f.mobile.trim(),
                propertyType: f.propertyType,
                location: f.location.trim(),
                area: f.area.trim() || "—",
                budget: Number(f.budget) || 0,
                purpose: f.purpose as "Lease" | "Purchase",
                assignedTo: f.assignedTo,
              };
              if (editing) updateLead(editing.id, payload);
              else addLead(payload);
              closeModal();
            }}
          >
            {editing ? "Save Changes" : "Create Lead"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Client / Company name">
          <Input value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Ahuja Industries" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Email">
            <Input value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="name@company.in" />
          </Field>
          <Field label="Mobile">
            <Input value={f.mobile} onChange={(e) => set("mobile", e.target.value)} placeholder="+91 98XXX XXXXX" />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Property type">
            <Select value={f.propertyType} onChange={(e) => set("propertyType", e.target.value)}>
              {PROPERTY_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </Select>
          </Field>
          <Field label="Purpose">
            <Select value={f.purpose} onChange={(e) => set("purpose", e.target.value)}>
              <option>Lease</option>
              <option>Purchase</option>
            </Select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Location">
            <Input value={f.location} onChange={(e) => set("location", e.target.value)} placeholder="e.g. Noida Sector 62" />
          </Field>
          <Field label="Area">
            <Input value={f.area} onChange={(e) => set("area", e.target.value)} placeholder="e.g. 5,000 sqft" />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Budget (₹)">
            <Input type="number" value={f.budget} onChange={(e) => set("budget", e.target.value)} placeholder="4800000" />
          </Field>
          <Field label="Assign to">
            <Select value={f.assignedTo} onChange={(e) => set("assignedTo", e.target.value)}>
              {employees.map((emp) => (
                <option key={emp.id}>{emp.name}</option>
              ))}
            </Select>
          </Field>
        </div>
      </div>
    </Modal>
  );
}

function PropertyForm() {
  const { closeModal, addProperty, updateProperty, modalData } = useStore();
  const editing = modalData as Property | null;
  const [f, setF] = useState({
    name: editing?.name ?? "",
    builder: editing?.builder ?? "",
    city: editing?.city ?? "",
    area: editing?.area ?? "",
    type: editing?.type ?? "Office",
    carpetArea: editing ? String(editing.carpetArea) : "",
    furnishing: editing?.furnishing ?? "Unfurnished",
    price: editing ? String(editing.price) : "",
    priceType: editing?.priceType ?? "Lease",
    parking: editing ? String(editing.parking) : "",
    status: editing?.status ?? "Available",
  });
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));
  const valid = f.name.trim() && f.city.trim() && f.price;

  return (
    <Modal
      title={editing ? "Edit Property" : "Add Property"}
      subtitle={editing ? "Update this listing" : "Add a unit to the inventory"}
      onClose={closeModal}
      footer={
        <>
          <Button variant="secondary" onClick={closeModal}>
            Cancel
          </Button>
          <Button
            disabled={!valid}
            onClick={() => {
              const payload = {
                name: f.name.trim(),
                builder: f.builder.trim() || "—",
                city: f.city.trim(),
                area: f.area.trim() || f.city.trim(),
                type: f.type,
                carpetArea: Number(f.carpetArea) || 0,
                furnishing: f.furnishing as "Furnished" | "Unfurnished" | "Semi-Furnished",
                price: Number(f.price) || 0,
                priceType: f.priceType as "Sale" | "Lease",
                parking: Number(f.parking) || 0,
                status: f.status as "Available" | "Reserved" | "Sold" | "Leased",
              };
              if (editing) updateProperty(editing.id, payload);
              else addProperty(payload);
              closeModal();
            }}
          >
            {editing ? "Save Changes" : "Add Property"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Property name">
          <Input value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Prestige Tech Park" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Builder">
            <Input value={f.builder} onChange={(e) => set("builder", e.target.value)} placeholder="e.g. Prestige Group" />
          </Field>
          <Field label="City">
            <Input value={f.city} onChange={(e) => set("city", e.target.value)} placeholder="e.g. Bangalore" />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Area / locality">
            <Input value={f.area} onChange={(e) => set("area", e.target.value)} placeholder="e.g. Whitefield" />
          </Field>
          <Field label="Type">
            <Select value={f.type} onChange={(e) => set("type", e.target.value)}>
              {PROPERTY_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Carpet area (sqft)">
            <Input type="number" value={f.carpetArea} onChange={(e) => set("carpetArea", e.target.value)} placeholder="5200" />
          </Field>
          <Field label="Parking">
            <Input type="number" value={f.parking} onChange={(e) => set("parking", e.target.value)} placeholder="6" />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Furnishing">
            <Select value={f.furnishing} onChange={(e) => set("furnishing", e.target.value)}>
              <option>Unfurnished</option>
              <option>Semi-Furnished</option>
              <option>Furnished</option>
            </Select>
          </Field>
          <Field label="Listing type">
            <Select value={f.priceType} onChange={(e) => set("priceType", e.target.value)}>
              <option>Lease</option>
              <option>Sale</option>
            </Select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Price (₹)">
            <Input type="number" value={f.price} onChange={(e) => set("price", e.target.value)} placeholder="5200000" />
          </Field>
          <Field label="Status">
            <Select value={f.status} onChange={(e) => set("status", e.target.value)}>
              {PROPERTY_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </Select>
          </Field>
        </div>
      </div>
    </Modal>
  );
}

function EmployeeForm() {
  const { closeModal, addEmployee, updateEmployee, modalData } = useStore();
  const editing = modalData as Employee | null;
  const [f, setF] = useState({
    name: editing?.name ?? "",
    email: editing?.email ?? "",
    role: editing?.role ?? "Employee",
    department: editing?.department ?? "Commercial",
  });
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));
  const valid = editing ? !!f.name.trim() : f.name.trim() && f.email.trim();

  return (
    <Modal
      title={editing ? "Edit Employee" : "Add Employee"}
      subtitle={editing ? "Update role & department" : "Add a team member"}
      onClose={closeModal}
      footer={
        <>
          <Button variant="secondary" onClick={closeModal}>
            Cancel
          </Button>
          <Button
            disabled={!valid}
            onClick={() => {
              if (editing) {
                updateEmployee(editing.id, {
                  name: f.name.trim(),
                  role: f.role as "Super Admin" | "Manager" | "Employee",
                  department: f.department,
                });
              } else {
                addEmployee({
                  name: f.name.trim(),
                  email: f.email.trim(),
                  role: f.role as "Super Admin" | "Manager" | "Employee",
                  department: f.department,
                });
              }
              closeModal();
            }}
          >
            {editing ? "Save Changes" : "Add Employee"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Full name">
          <Input value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Priya Sharma" />
        </Field>
        <Field label="Email">
          <Input
            value={f.email}
            onChange={(e) => set("email", e.target.value)}
            placeholder="name@estatein.in"
            disabled={!!editing}
            className={editing ? "bg-slate-50 text-slate-400" : undefined}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Role">
            <Select value={f.role} onChange={(e) => set("role", e.target.value)}>
              <option>Employee</option>
              <option>Manager</option>
              <option>Super Admin</option>
            </Select>
          </Field>
          <Field label="Department">
            <Select value={f.department} onChange={(e) => set("department", e.target.value)}>
              <option>Commercial</option>
              <option>Residential</option>
              <option>Operations</option>
            </Select>
          </Field>
        </div>
      </div>
    </Modal>
  );
}

function VisitForm() {
  const { employees, properties, closeModal, addSiteVisit, updateSiteVisit, modalData } = useStore();
  const editing = modalData as SiteVisit | null;
  const [f, setF] = useState({
    property: editing?.property ?? properties[0]?.name ?? "",
    client: editing?.client ?? "",
    employee: editing?.employee ?? employees[0]?.name ?? "",
    date: editing?.date ?? new Date().toISOString().slice(0, 10),
    time: editing?.time ?? "11:00",
    area: editing?.area ?? "",
  });
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));
  const valid = f.client.trim() && f.property && f.date;

  return (
    <Modal
      title={editing ? "Edit Site Visit" : "Schedule Site Visit"}
      subtitle={editing ? "Update this viewing" : "Book a property viewing"}
      onClose={closeModal}
      footer={
        <>
          <Button variant="secondary" onClick={closeModal}>
            Cancel
          </Button>
          <Button
            disabled={!valid}
            onClick={() => {
              const prop = properties.find((p) => p.name === f.property);
              const payload = {
                property: f.property,
                client: f.client.trim(),
                employee: f.employee,
                date: f.date,
                time: f.time,
                area: f.area.trim() || (prop ? `${prop.area}, ${prop.city}` : "—"),
              };
              if (editing) updateSiteVisit(editing.id, payload);
              else addSiteVisit(payload);
              closeModal();
            }}
          >
            {editing ? "Save Changes" : "Schedule Visit"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Property">
          <Select value={f.property} onChange={(e) => set("property", e.target.value)}>
            {properties.map((p) => (
              <option key={p.id}>{p.name}</option>
            ))}
          </Select>
        </Field>
        <Field label="Client name">
          <Input value={f.client} onChange={(e) => set("client", e.target.value)} placeholder="e.g. Arjun Mehta" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Date">
            <Input type="date" value={f.date} onChange={(e) => set("date", e.target.value)} />
          </Field>
          <Field label="Time">
            <Input type="time" value={f.time} onChange={(e) => set("time", e.target.value)} />
          </Field>
        </div>
        <Field label="Assign to">
          <Select value={f.employee} onChange={(e) => set("employee", e.target.value)}>
            {employees.map((emp) => (
              <option key={emp.id}>{emp.name}</option>
            ))}
          </Select>
        </Field>
      </div>
    </Modal>
  );
}

function DealForm() {
  const { employees, properties, closeModal, addDeal, updateDeal, modalData } = useStore();
  const editing = modalData as Deal | null;
  const [f, setF] = useState({
    client: editing?.client ?? "",
    property: editing?.property ?? properties[0]?.name ?? "",
    amount: editing ? String(editing.amount) : "",
    brokerage: editing ? String(editing.brokerage) : "",
    closingDate: editing?.closingDate ?? new Date().toISOString().slice(0, 10),
    status: editing?.status ?? "Won",
    employee: editing?.employee ?? employees[0]?.name ?? "",
    lostReason: editing?.lostReason ?? "",
  });
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));
  const isWon = f.status === "Won";
  const valid =
    f.client.trim() && f.property && f.closingDate && (isWon || f.lostReason.trim());

  return (
    <Modal
      title={editing ? "Edit Deal" : "Add Deal"}
      subtitle="Record a closed deal — won or lost"
      onClose={closeModal}
      footer={
        <>
          <Button variant="secondary" onClick={closeModal}>
            Cancel
          </Button>
          <Button
            disabled={!valid}
            onClick={() => {
              const payload = {
                client: f.client.trim(),
                property: f.property,
                amount: isWon ? Number(f.amount) || 0 : 0,
                brokerage: isWon ? Number(f.brokerage) || 0 : 0,
                closingDate: f.closingDate,
                status: f.status as "Won" | "Lost",
                employee: f.employee,
                lostReason: isWon ? undefined : f.lostReason.trim(),
              };
              if (editing) updateDeal(editing.id, payload);
              else addDeal(payload);
              closeModal();
            }}
          >
            {editing ? "Save Changes" : "Add Deal"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Client">
          <Input value={f.client} onChange={(e) => set("client", e.target.value)} placeholder="e.g. Vertex Capital" />
        </Field>
        <Field label="Property">
          <Select value={f.property} onChange={(e) => set("property", e.target.value)}>
            {properties.map((p) => (
              <option key={p.id}>{p.name}</option>
            ))}
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Outcome">
            <Select value={f.status} onChange={(e) => set("status", e.target.value)}>
              <option>Won</option>
              <option>Lost</option>
            </Select>
          </Field>
          <Field label="Closing date">
            <Input type="date" value={f.closingDate} onChange={(e) => set("closingDate", e.target.value)} />
          </Field>
        </div>
        {isWon ? (
          <div className="grid grid-cols-2 gap-3">
            <Field label="Deal amount (₹)">
              <Input type="number" value={f.amount} onChange={(e) => set("amount", e.target.value)} placeholder="9600000" />
            </Field>
            <Field label="Brokerage (₹)">
              <Input type="number" value={f.brokerage} onChange={(e) => set("brokerage", e.target.value)} placeholder="480000" />
            </Field>
          </div>
        ) : (
          <Field label="Lost reason">
            <Input value={f.lostReason} onChange={(e) => set("lostReason", e.target.value)} placeholder="e.g. Competitor / Budget Issue" />
          </Field>
        )}
        <Field label="Agent">
          <Select value={f.employee} onChange={(e) => set("employee", e.target.value)}>
            {employees.map((emp) => (
              <option key={emp.id}>{emp.name}</option>
            ))}
          </Select>
        </Field>
      </div>
    </Modal>
  );
}
