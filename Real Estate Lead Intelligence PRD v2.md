# Real Estate Lead Intelligence & Deal Management Platform

## Product Requirements Document (PRD) — Version 2

### Vision

Build a SaaS platform for commercial and residential real estate brokerage firms that automates lead intake, qualification, communication, property matching, follow-ups, and performance tracking.

The objective is to eliminate Excel-based workflows, reduce response time to new inquiries, improve lead conversion, and give management complete visibility into employee activities and deal pipelines.

---

## 1. Problem Statement

**Current Workflow:**

1. Customer sends inquiry through email.
2. Employee reads email manually.
3. Employee calls customer for missing details.
4. Employee enters information into Excel.
5. Employee searches available properties manually.
6. Employee sends property details over email or WhatsApp.
7. Follow-ups are tracked manually.
8. Management has limited visibility into activities.

Conference rooms in some buildings are also booked **manually** (calls, WhatsApp, sign-up sheets), causing double bookings and no visibility.

**Problems:**

- Lead information scattered across emails and Excel sheets.
- Slow response times.
- Leads often forgotten.
- No standardized communication.
- No centralized property database.
- No employee accountability.
- No management reporting.
- Manual, conflict-prone conference room booking.

---

## 2. Product Goals

**Primary Goals:**

- Capture all incoming inquiries automatically.
- Extract client requirements from emails.
- Create leads automatically.
- Assist employees in responding faster.
- Track every interaction.
- Centralize property inventory.
- Measure employee performance.
- Track deal closures and revenue.

**Success Metrics:**

- Lead response time under 10 minutes.
- 90% reduction in manual data entry.
- Zero lost leads.
- Complete lead lifecycle tracking.
- Improved lead-to-deal conversion rates.

---

## 3. Target Users

### Employee / Broker

**Responsibilities:**

- Manage leads.
- Contact clients.
- Conduct site visits.
- Negotiate deals.
- Update deal status.

### Team Manager

**Responsibilities:**

- Monitor employee activities.
- Review pipeline.
- Track performance.

### Company Owner

**Responsibilities:**

- Revenue visibility.
- Team monitoring.
- Business analytics.
- Deal tracking.

---

## 4. User Roles

### Super Admin

- Manage organization
- Manage subscription
- Manage employees
- Access all data
- Manage conference rooms (add/edit rooms, mark Active / Inactive)

### Manager

- View all assigned employees
- View all leads
- Assign leads
- View reports
- View all conference room bookings; cancel/reassign any booking; view room utilization

### Employee

- Manage assigned leads
- Send emails
- Update activities
- Update deal status
- Create / view / cancel **own** conference room bookings; view all bookings

---

## 5. Core Modules

### Module 1: Employee Management

**Features:**

- Employee directory
- Designation
- Team assignment
- Email integration
- Status (Active / Inactive)

**Fields:**

- Name
- Email
- Mobile
- Role
- Department
- Joining Date

### Module 2: Email Integration

**Supported:**

- Gmail
- Google Workspace

Employee connects email account using OAuth.

**System accesses:**

- Incoming inquiries
- Sent emails
- Email threads

**Functions:**

- Sync emails
- Detect property inquiries
- Create leads automatically

### Module 3: Lead Management

**Lead Sources:**

- Email
- Website Forms
- Manual Entry

**Lead Pipeline:**

New Lead → Qualified → Contacted → Site Visit Scheduled → Negotiation → Proposal Sent → Closed Won → Closed Lost

**Lead Fields:**

*Basic Information*

- Lead ID
- Name
- Email
- Mobile

*Requirement Details*

- Property Type
- Location
- Area Requirement
- Budget
- Purchase / Lease
- Furnished / Unfurnished
- Timeline

*System Fields*

- Assigned Employee
- Lead Source
- Created Date
- Last Contact Date
- Status

### Module 4: AI Requirement Extraction

**Purpose:**

Convert unstructured emails into structured data.

**Example Input:**

"We need 5000 sqft office space in Noida Sector 62 with budget around 2 lakh monthly."

**Output:**

Location: Noida Sector 62 · Area: 5000 sqft · Budget: ₹2 lakh/month · Property Type: Office · Purpose: Lease

**Implementation:**

OpenAI API — single extraction request. Store structured response in database.

### Module 5: Missing Information Detection

System validates lead.

**Required Fields:**

- Location
- Property Type
- Budget
- Area
- Lease/Purchase

**If missing:** Generate follow-up email draft.

**Example:**

"Thank you for your inquiry. Could you please share your preferred budget and area requirements?"

Employee reviews and sends.

### Module 6: Property Inventory Management

**Purpose:**

Maintain internal property database.

**Fields:**

*Property Details*

- Property ID
- Property Name
- Builder
- Address
- City
- Area

*Property Specifications*

- Type
- Carpet Area
- Built-up Area
- Furnishing Status
- Parking

*Financial Details*

- Sale Price
- Lease Rent
- Maintenance Charges

*Media*

- Images
- Brochure PDF

*Status*

- Available
- Reserved
- Sold
- Leased

### Module 7: Property Matching Engine

**Matching Criteria:**

- Location
- Budget
- Area
- Property Type

System suggests: Top Matching Properties.

Employee selects properties to send. **No AI required. SQL filtering only.**

### Module 8: Email Communication Center

**Functions:**

- View email history
- Reply from platform
- Send property proposals

**Features:**

- Professional email templates
- Company branding
- Signature management

All communication stored against lead.

### Module 9: Activity Tracking

**Track:**

- Calls
- Emails
- Meetings
- Site Visits

**Activity Fields:**

- Activity Type
- Date
- Notes
- Employee

**Timeline View:**

Lead created → Email sent → Call completed → Meeting scheduled → Site visit completed

### Module 10: Site Visit Management

**Features:**

- Schedule site visit
- Calendar view
- Reminder notifications

**Fields:**

- Property
- Date
- Time
- Client
- Assigned Employee

### Module 11: Deal Management

Track complete closure.

**Fields:**

- Property
- Client
- Final Amount
- Brokerage
- Closing Date

**Status:** Won / Lost

**Lost Reasons:**

- Budget Issue
- Competitor
- Delayed Decision
- Other

### Module 12: Reports & Analytics

**Owner Dashboard**

*Revenue Metrics*

- Total Revenue
- Monthly Revenue
- Closed Deals

*Lead Metrics*

- Total Leads
- Qualified Leads
- Active Leads

*Employee Metrics*

- Leads Assigned
- Calls Made
- Meetings Conducted
- Deals Closed

*Pipeline Metrics*

- Pipeline Value
- Expected Revenue

### Module 13: Conference Room Booking

**Purpose:**

Let employees view conference room availability across buildings, book a time slot, and see all bookings on a shared dashboard — replacing the current manual booking process.

> **Assumptions:** One conference room per building (booking is per-building). Internal employees only (no public/external booking in Phase 1). No AI — pure CRUD + SQL availability checks.

**Conference Room Fields** (one room per building):

- Room ID
- Building Name
- Address / Location
- Capacity (seats)
- Amenities (Projector / TV / Whiteboard / Video Conferencing)
- Status (Active / Inactive)

**Booking Fields:**

- Booking ID
- Room (Building)
- Booked By (Employee)
- Title / Purpose
- Client / Company Name (optional)
- Date
- Start Time
- End Time
- Attendees / Headcount (optional)
- Notes (optional)
- Status (Booked / Cancelled / Completed)
- Created Date

**Core Functions:**

1. View availability — free and busy slots for a room on a given day.
2. Create booking — pick a building, date, and time slot.
3. Conflict prevention — reject any booking that overlaps an existing active booking for the same room.
4. View bookings — All view + My Bookings.
5. Cancel booking — frees the slot; status becomes Cancelled.
6. Edit booking — re-runs the overlap check.

**Conflict Rule** (same room, status = `Booked`):

```
new.start_time < existing.end_time  AND  new.end_time > existing.start_time
```

**Dashboard / UI:**

- Calendar / Day view — timeline of a room's bookings; free slots clickable to book.
- List view — upcoming bookings, filterable by Building, Employee, Date.
- My Bookings — the logged-in employee's bookings.
- Booking form — building, date, start/end time, purpose, client/company, notes.

**Reminder Notifications:** before the meeting, via the existing `notifications` table (same pattern as Module 10).

**No AI required.** Availability and conflict checks are SQL only.

---

## 6. AI Usage Strategy

AI should be used only where necessary.

**Use AI For:**

1. Requirement extraction
2. Missing information analysis
3. Email drafting

**Do NOT Use AI For:**

- Property search
- CRM operations
- Dashboards
- Reporting
- User management
- Conference room booking (CRUD + SQL only)

**Reason:** Minimize operational costs.

---

## 7. Database Design

**Tables:**

- users
- organizations
- employees
- leads
- lead_requirements
- properties
- property_images
- activities
- emails
- site_visits
- deals
- notifications
- audit_logs
- **conference_rooms** — one row per building's conference room
  - `id`, `organization_id`, `building_name`, `address`, `capacity`, `amenities`, `status`, `created_at`
- **room_bookings** — one row per booking
  - `id`, `organization_id`, `room_id` (→ conference_rooms), `employee_id` (→ employees), `title`, `client_company`, `booking_date`, `start_time`, `end_time`, `attendees`, `notes`, `status`, `created_at`

> Conference room reminders reuse the existing `notifications` table. No new AI tables.

---

## 8. Technology Stack

**Frontend**

- Next.js
- TypeScript
- Tailwind CSS
- shadcn/ui

**Backend**

- Next.js API Routes
- Server Actions

**Database**

- PostgreSQL (Supabase)

**Authentication**

- Supabase Auth

**Email Integration**

- Gmail API

**Email Sending**

- Resend

**AI**

- OpenAI API

**Deployment**

- Vercel
- Supabase

---

## 9. Security

**Requirements:**

- OAuth based Gmail connection
- Role-based access control
- Encrypted tokens
- Audit logs
- Secure file uploads

---

## 10. Phase 1 MVP Scope

**Must Have**

- User authentication
- Employee management
- Gmail integration
- Lead creation
- AI extraction
- Property inventory
- Property matching
- Email drafts
- Lead pipeline
- Deal management
- Owner dashboard
- Conference room booking
- Booking dashboard (calendar + list view)

**Not Included**

- WhatsApp integration
- Call recording
- Mobile application
- OCR processing
- Voice AI
- Advanced analytics
- External / public conference room booking by outside companies
- Multiple rooms per building
- Booking approval workflow
- Recurring bookings

---

## 11. Future Roadmap

**Phase 2**

- WhatsApp Business Integration
- Call Logs
- Automated Follow-Ups
- PDF Proposal Generator
- External company self-service room booking
- Multiple bookable rooms per building
- Booking approval workflow
- Room utilization analytics on the owner dashboard

**Phase 3**

- AI Call Summaries
- Voice Notes Processing
- CRM Integrations
- Mobile Apps

**Phase 4**

- Predictive Lead Scoring
- Revenue Forecasting
- AI Negotiation Assistant
- Multi-Organization SaaS Platform

---

## Business Positioning

"An AI-assisted Real Estate CRM that automatically captures inquiries, organizes leads, recommends properties, tracks employee performance, and helps brokerage firms close deals faster."

**Core Promise:**

Never lose a lead. Never miss a follow-up. Never depend on Excel again.
