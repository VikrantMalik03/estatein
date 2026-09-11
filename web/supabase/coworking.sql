-- ============================================================================
-- Supremework Coworking — pivot the schema from residential property to a
-- coworking-space / seat-based model. Run this AFTER setup.sql, in
-- Supabase → SQL Editor. Idempotent: safe to re-run.
-- ============================================================================

-- ---------------------------------------------------------------- properties
-- A "property" row is now a coworking location sold by the seat.
alter table properties
  add column if not exists sector              text    not null default '',
  add column if not exists address             text    not null default '',
  add column if not exists total_seats         integer not null default 0,
  add column if not exists occupied_seats      integer not null default 0,
  add column if not exists price_per_seat      numeric not null default 0,
  add column if not exists price_note          text    not null default '',
  add column if not exists distance_from_metro text    not null default '',
  add column if not exists amenities           text[]  not null default '{}',
  add column if not exists contact_name        text    not null default '',
  add column if not exists contact_phone       text    not null default '';

alter table properties alter column type set default 'Coworking';

-- Drop the residential columns we no longer use.
alter table properties
  drop column if exists builder,
  drop column if exists carpet_area,
  drop column if exists furnishing,
  drop column if exists price,
  drop column if exists price_type,
  drop column if exists parking,
  drop column if exists area;

-- --------------------------------------------------------------------- leads
-- A "lead" row is now an inbound client enquiry for seats.
alter table leads
  add column if not exists seats_required    integer     not null default 0,
  add column if not exists preferred_location text       not null default '',
  add column if not exists move_in_timeline  text        not null default '',
  add column if not exists message           text        not null default '',
  add column if not exists proposal_status   text        not null default 'Pending',
  add column if not exists proposed_spaces   text[]      not null default '{}',
  add column if not exists proposal_sent_at  timestamptz;

-- Drop the residential lead columns.
alter table leads
  drop column if exists property_type,
  drop column if exists location,
  drop column if exists area,
  drop column if exists purpose;

-- The lead_requirements helper table referenced the old enums; drop it.
drop table if exists lead_requirements cascade;
