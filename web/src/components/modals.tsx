"use client";

import { useState } from "react";
import { Modal, Field, Input, Select, Button } from "@/components/ui";
import { useStore } from "@/lib/store";

const PROPERTY_TYPES = ["Office", "Apartment", "Villa", "Retail", "Warehouse"];

/** Reads store.modal and renders the matching form. Mounted once in layout. */
export function Modals() {
  const store = useStore();
  if (store.modal === "lead") return <LeadForm />;
  if (store.modal === "property") return <PropertyForm />;
  if (store.modal === "employee") return <EmployeeForm />;
  if (store.modal === "visit") return <VisitForm />;
  return null;
}

function LeadForm() {
  const { employees, closeModal, addLead } = useStore();
  const [f, setF] = useState({
    name: "",
    email: "",
    mobile: "",
    propertyType: "Office",
    location: "",
    area: "",
    budget: "",
    purpose: "Lease",
    assignedTo: employees[0]?.name ?? "",
  });
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));
  const valid = f.name.trim() && f.location.trim() && f.assignedTo;

  return (
    <Modal
      title="New Lead"
      subtitle="Capture an inquiry into the pipeline"
      onClose={closeModal}
      footer={
        <>
          <Button variant="secondary" onClick={closeModal}>
            Cancel
          </Button>
          <Button
            disabled={!valid}
            onClick={() => {
              addLead({
                name: f.name.trim(),
                email: f.email.trim(),
                mobile: f.mobile.trim(),
                propertyType: f.propertyType,
                location: f.location.trim(),
                area: f.area.trim() || "—",
                budget: Number(f.budget) || 0,
                purpose: f.purpose as "Lease" | "Purchase",
                assignedTo: f.assignedTo,
              });
              closeModal();
            }}
          >
            Create Lead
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
  const { closeModal, addProperty } = useStore();
  const [f, setF] = useState({
    name: "",
    builder: "",
    city: "",
    area: "",
    type: "Office",
    carpetArea: "",
    furnishing: "Unfurnished",
    price: "",
    priceType: "Lease",
    parking: "",
  });
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));
  const valid = f.name.trim() && f.city.trim() && f.price;

  return (
    <Modal
      title="Add Property"
      subtitle="Add a unit to the inventory"
      onClose={closeModal}
      footer={
        <>
          <Button variant="secondary" onClick={closeModal}>
            Cancel
          </Button>
          <Button
            disabled={!valid}
            onClick={() => {
              addProperty({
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
                status: "Available",
              });
              closeModal();
            }}
          >
            Add Property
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
        <Field label="Price (₹)">
          <Input type="number" value={f.price} onChange={(e) => set("price", e.target.value)} placeholder="5200000" />
        </Field>
      </div>
    </Modal>
  );
}

function EmployeeForm() {
  const { closeModal, addEmployee } = useStore();
  const [f, setF] = useState({
    name: "",
    email: "",
    role: "Employee",
    department: "Commercial",
  });
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));
  const valid = f.name.trim() && f.email.trim();

  return (
    <Modal
      title="Add Employee"
      subtitle="Add a team member"
      onClose={closeModal}
      footer={
        <>
          <Button variant="secondary" onClick={closeModal}>
            Cancel
          </Button>
          <Button
            disabled={!valid}
            onClick={() => {
              addEmployee({
                name: f.name.trim(),
                email: f.email.trim(),
                role: f.role as "Super Admin" | "Manager" | "Employee",
                department: f.department,
              });
              closeModal();
            }}
          >
            Add Employee
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <Field label="Full name">
          <Input value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Priya Sharma" />
        </Field>
        <Field label="Email">
          <Input value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="name@estatein.in" />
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
  const { employees, properties, closeModal, addSiteVisit } = useStore();
  const [f, setF] = useState({
    property: properties[0]?.name ?? "",
    client: "",
    employee: employees[0]?.name ?? "",
    date: new Date().toISOString().slice(0, 10),
    time: "11:00",
    area: "",
  });
  const set = (k: string, v: string) => setF((p) => ({ ...p, [k]: v }));
  const valid = f.client.trim() && f.property && f.date;

  return (
    <Modal
      title="Schedule Site Visit"
      subtitle="Book a property viewing"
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
              addSiteVisit({
                property: f.property,
                client: f.client.trim(),
                employee: f.employee,
                date: f.date,
                time: f.time,
                area: f.area.trim() || (prop ? `${prop.area}, ${prop.city}` : "—"),
              });
              closeModal();
            }}
          >
            Schedule Visit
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
