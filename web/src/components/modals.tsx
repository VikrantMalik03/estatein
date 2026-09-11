"use client";

import { useState } from "react";
import { Modal, Field, Input, Select, Button } from "@/components/ui";
import { useStore } from "@/lib/store";
import type { Lead, Property, Employee, SiteVisit, Deal } from "@/lib/data";

const SPACE_STATUSES = ["Available", "Reserved", "Sold", "Leased"];
const SPACE_TYPES = ["Coworking", "Managed Office", "Private Cabin", "Virtual Office"];
const TIMELINES = ["Immediate", "Within 1 month", "1–3 months", "Flexible"];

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
    company: editing?.company ?? "",
    email: editing?.email ?? "",
    mobile: editing?.mobile ?? "",
    seatsRequired: editing ? String(editing.seatsRequired) : "",
    budget: editing && editing.budget ? String(editing.budget) : "",
    preferredLocation: editing?.preferredLocation ?? "",
    moveInTimeline: editing?.moveInTimeline ?? "Within 1 month",
    message: editing?.message ?? "",
    assignedTo: editing?.assignedTo ?? employees[0]?.name ?? "",
  });
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));
  const valid = f.name.trim() && f.email.trim() && Number(f.seatsRequired) > 0;

  return (
    <Modal
      title={editing ? "Edit Enquiry" : "New Enquiry"}
      subtitle={editing ? "Update this client's details" : "Capture a client requirement into the pipeline"}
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
                company: f.company.trim() || undefined,
                email: f.email.trim(),
                mobile: f.mobile.trim(),
                seatsRequired: Number(f.seatsRequired) || 0,
                budget: Number(f.budget) || 0,
                preferredLocation: f.preferredLocation.trim(),
                moveInTimeline: f.moveInTimeline,
                message: f.message.trim() || undefined,
                assignedTo: f.assignedTo,
              };
              if (editing) updateLead(editing.id, payload);
              else addLead(payload);
              closeModal();
            }}
          >
            {editing ? "Save Changes" : "Create Enquiry"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Contact name">
            <Input value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Rohan Gupta" />
          </Field>
          <Field label="Company">
            <Input value={f.company} onChange={(e) => set("company", e.target.value)} placeholder="e.g. Acme Pvt Ltd" />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Email">
            <Input value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="name@company.com" />
          </Field>
          <Field label="Mobile">
            <Input value={f.mobile} onChange={(e) => set("mobile", e.target.value)} placeholder="+91 98XXX XXXXX" />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Seats required">
            <Input type="number" value={f.seatsRequired} onChange={(e) => set("seatsRequired", e.target.value)} placeholder="10" />
          </Field>
          <Field label="Monthly budget (₹, optional)">
            <Input type="number" value={f.budget} onChange={(e) => set("budget", e.target.value)} placeholder="95000" />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Preferred location">
            <Input value={f.preferredLocation} onChange={(e) => set("preferredLocation", e.target.value)} placeholder="e.g. Noida / Sector 16" />
          </Field>
          <Field label="Move-in timeline">
            <Select value={f.moveInTimeline} onChange={(e) => set("moveInTimeline", e.target.value)}>
              {TIMELINES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Requirement / message">
          <Input value={f.message} onChange={(e) => set("message", e.target.value)} placeholder="Any specific needs…" />
        </Field>
        <Field label="Assign to">
          <Select value={f.assignedTo} onChange={(e) => set("assignedTo", e.target.value)}>
            {employees.length === 0 && <option value="">Unassigned</option>}
            {employees.map((emp) => (
              <option key={emp.id}>{emp.name}</option>
            ))}
          </Select>
        </Field>
      </div>
    </Modal>
  );
}

function PropertyForm() {
  const { closeModal, addProperty, updateProperty, modalData } = useStore();
  const editing = modalData as Property | null;
  const [f, setF] = useState({
    name: editing?.name ?? "",
    city: editing?.city ?? "",
    sector: editing?.sector ?? "",
    address: editing?.address ?? "",
    type: editing?.type ?? "Coworking",
    totalSeats: editing ? String(editing.totalSeats) : "",
    occupiedSeats: editing ? String(editing.occupiedSeats) : "",
    pricePerSeat: editing ? String(editing.pricePerSeat) : "",
    priceNote: editing?.priceNote ?? "+GST",
    distanceFromMetro: editing?.distanceFromMetro ?? "",
    amenities: editing?.amenities.join(", ") ?? "",
    contactName: editing?.contactName ?? "",
    contactPhone: editing?.contactPhone ?? "",
    status: editing?.status ?? "Available",
  });
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));
  const valid = f.name.trim() && f.city.trim() && Number(f.totalSeats) > 0 && f.pricePerSeat;

  return (
    <Modal
      title={editing ? "Edit Space" : "Add Space"}
      subtitle={editing ? "Update this location" : "Add a coworking location to the inventory"}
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
                city: f.city.trim(),
                sector: f.sector.trim(),
                address: f.address.trim(),
                type: f.type,
                totalSeats: Number(f.totalSeats) || 0,
                occupiedSeats: Number(f.occupiedSeats) || 0,
                pricePerSeat: Number(f.pricePerSeat) || 0,
                priceNote: f.priceNote.trim(),
                distanceFromMetro: f.distanceFromMetro.trim(),
                amenities: f.amenities.split(",").map((a) => a.trim()).filter(Boolean),
                contactName: f.contactName.trim(),
                contactPhone: f.contactPhone.trim(),
                status: f.status as "Available" | "Reserved" | "Sold" | "Leased",
              };
              if (editing) updateProperty(editing.id, payload);
              else addProperty(payload);
              closeModal();
            }}
          >
            {editing ? "Save Changes" : "Add Space"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Space name">
          <Input value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Supremework Coworking" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="City">
            <Input value={f.city} onChange={(e) => set("city", e.target.value)} placeholder="e.g. Noida" />
          </Field>
          <Field label="Sector / locality">
            <Input value={f.sector} onChange={(e) => set("sector", e.target.value)} placeholder="e.g. Film City, Sector 16A" />
          </Field>
        </div>
        <Field label="Full address">
          <Input value={f.address} onChange={(e) => set("address", e.target.value)} placeholder="Plot no…, Tower, Floor, Sector, City" />
        </Field>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Total seats">
            <Input type="number" value={f.totalSeats} onChange={(e) => set("totalSeats", e.target.value)} placeholder="337" />
          </Field>
          <Field label="Occupied">
            <Input type="number" value={f.occupiedSeats} onChange={(e) => set("occupiedSeats", e.target.value)} placeholder="64" />
          </Field>
          <Field label="Type">
            <Select value={f.type} onChange={(e) => set("type", e.target.value)}>
              {SPACE_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </Select>
          </Field>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Field label="Price / seat (₹)">
            <Input type="number" value={f.pricePerSeat} onChange={(e) => set("pricePerSeat", e.target.value)} placeholder="9500" />
          </Field>
          <Field label="Price note">
            <Input value={f.priceNote} onChange={(e) => set("priceNote", e.target.value)} placeholder="+GST" />
          </Field>
          <Field label="Status">
            <Select value={f.status} onChange={(e) => set("status", e.target.value)}>
              {SPACE_STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Distance from metro">
          <Input value={f.distanceFromMetro} onChange={(e) => set("distanceFromMetro", e.target.value)} placeholder="e.g. 500 m from Sector 18 metro" />
        </Field>
        <Field label="Amenities (comma-separated)">
          <Input value={f.amenities} onChange={(e) => set("amenities", e.target.value)} placeholder="Wi-Fi, AC, Tea & coffee, Meeting rooms" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Contact name">
            <Input value={f.contactName} onChange={(e) => set("contactName", e.target.value)} placeholder="e.g. Anuj Kashyap" />
          </Field>
          <Field label="Contact phone">
            <Input value={f.contactPhone} onChange={(e) => set("contactPhone", e.target.value)} placeholder="e.g. 8826250824" />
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
                area: f.area.trim() || (prop ? `${prop.sector}, ${prop.city}` : "—"),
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
