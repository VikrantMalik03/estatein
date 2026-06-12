-- ============================================================================
-- Estatein — Real Estate Lead Intelligence & Deal Management
-- Schema v1 (Phase 1 MVP).  Run this in Supabase → SQL Editor.
-- ============================================================================

-- Extensions (gen_random_uuid) — present by default on Supabase.
create extension if not exists pgcrypto;

-- ----------------------------------------------------------------- Enums -----
create type user_role        as enum ('super_admin', 'manager', 'employee');
create type employee_status  as enum ('Active', 'Inactive');
create type lead_stage       as enum ('New','Qualified','Contacted','Site Visit','Negotiation','Proposal Sent','Closed Won','Closed Lost');
create type lead_source      as enum ('Email','Website','Manual');
create type lead_purpose     as enum ('Lease','Purchase');
create type property_status  as enum ('Available','Reserved','Sold','Leased');
create type furnishing_type  as enum ('Furnished','Unfurnished','Semi-Furnished');
create type price_type       as enum ('Sale','Lease');
create type deal_status      as enum ('Won','Lost');
create type booking_status   as enum ('Booked','Cancelled','Completed');
create type activity_type    as enum ('Call','Email','Meeting','Site Visit','AI','Lead','Deal');

-- -------------------------------------------------------------- Core tables --

create table organizations (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  created_at  timestamptz not null default now()
);

-- One profile per auth user. Created automatically on signup (trigger below).
create table profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  org_id      uuid references organizations(id) on delete cascade,
  full_name   text not null default '',
  email       text not null default '',
  role        user_role not null default 'employee',
  department  text not null default 'Operations',
  status      employee_status not null default 'Active',
  created_at  timestamptz not null default now()
);

create table properties (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations(id) on delete cascade,
  name        text not null,
  builder     text default '',
  city        text default '',
  area        text default '',
  type        text default 'Office',
  carpet_area integer default 0,
  furnishing  furnishing_type default 'Unfurnished',
  price       numeric default 0,
  price_type  price_type default 'Lease',
  parking     integer default 0,
  status      property_status default 'Available',
  image       text default 'from-indigo-500 to-blue-500',
  created_at  timestamptz not null default now()
);

create table property_images (
  id          uuid primary key default gen_random_uuid(),
  property_id uuid not null references properties(id) on delete cascade,
  url         text not null
);

create table leads (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references organizations(id) on delete cascade,
  name          text not null,
  company       text,
  email         text default '',
  mobile        text default '',
  property_type text default 'Office',
  location      text default '',
  area          text default '',
  budget        numeric default 0,
  purpose       lead_purpose default 'Lease',
  stage         lead_stage default 'New',
  source        lead_source default 'Manual',
  assigned_to   text default '',           -- employee display name (Phase 1)
  missing_info  text[] default '{}',
  created_at    date not null default current_date,
  last_contact  date not null default current_date
);

-- Structured requirements extracted by AI (kept separate per the PRD).
create table lead_requirements (
  id            uuid primary key default gen_random_uuid(),
  lead_id       uuid not null references leads(id) on delete cascade,
  property_type text,
  location      text,
  area          text,
  budget        numeric,
  purpose       lead_purpose,
  furnishing    furnishing_type,
  timeline      text
);

create table conference_rooms (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations(id) on delete cascade,
  building    text not null,
  address     text default '',
  capacity    integer default 0,
  amenities   text[] default '{}',
  status      employee_status default 'Active'
);

create table room_bookings (
  id            uuid primary key default gen_random_uuid(),
  org_id        uuid not null references organizations(id) on delete cascade,
  room_id       uuid not null references conference_rooms(id) on delete cascade,
  title         text not null,
  company       text,
  employee      text default '',
  booking_date  date not null,
  start_time    time not null,
  end_time      time not null,
  status        booking_status not null default 'Booked',
  created_at    timestamptz not null default now()
);

create table site_visits (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations(id) on delete cascade,
  property    text not null,
  client      text not null,
  employee    text default '',
  visit_date  date not null,
  visit_time  time not null,
  area        text default ''
);

create table deals (
  id           uuid primary key default gen_random_uuid(),
  org_id       uuid not null references organizations(id) on delete cascade,
  client       text not null,
  property     text not null,
  amount       numeric default 0,
  brokerage    numeric default 0,
  closing_date date,
  status       deal_status not null default 'Won',
  employee     text default '',
  lost_reason  text
);

create table activities (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations(id) on delete cascade,
  type        activity_type not null default 'Lead',
  title       text not null,
  detail      text default '',
  employee    text default '',
  created_at  timestamptz not null default now()
);

create table emails (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations(id) on delete cascade,
  lead_id     uuid references leads(id) on delete cascade,
  direction   text default 'outbound',
  subject     text default '',
  body        text default '',
  created_at  timestamptz not null default now()
);

create table notifications (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid not null references organizations(id) on delete cascade,
  user_id     uuid references profiles(id) on delete cascade,
  title       text not null,
  detail      text default '',
  read        boolean not null default false,
  created_at  timestamptz not null default now()
);

create table audit_logs (
  id          uuid primary key default gen_random_uuid(),
  org_id      uuid references organizations(id) on delete cascade,
  user_id     uuid references profiles(id) on delete set null,
  action      text not null,
  entity      text default '',
  created_at  timestamptz not null default now()
);

-- ----------------------------------------------- Signup → org + profile -----
-- Each new user gets their own organization and becomes its super_admin.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  new_org_id uuid;
begin
  insert into organizations (name)
  values (coalesce(nullif(new.raw_user_meta_data->>'org_name', ''), 'My Brokerage'))
  returning id into new_org_id;

  insert into profiles (id, org_id, full_name, email, role, department)
  values (
    new.id,
    new_org_id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email,
    'super_admin',
    'Operations'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Helper: the org_id of the currently authenticated user.
create or replace function public.auth_org_id()
returns uuid
language sql stable security definer set search_path = public
as $$
  select org_id from profiles where id = auth.uid();
$$;
