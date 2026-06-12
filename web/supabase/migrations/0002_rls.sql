-- ============================================================================
-- Row-Level Security — every row is scoped to the user's organization.
-- Run this AFTER 0001_init.sql.
-- ============================================================================

alter table organizations    enable row level security;
alter table profiles          enable row level security;
alter table properties        enable row level security;
alter table property_images   enable row level security;
alter table leads             enable row level security;
alter table lead_requirements enable row level security;
alter table conference_rooms  enable row level security;
alter table room_bookings     enable row level security;
alter table site_visits       enable row level security;
alter table deals             enable row level security;
alter table activities        enable row level security;
alter table emails            enable row level security;
alter table notifications     enable row level security;
alter table audit_logs        enable row level security;

-- organizations: a user can see only their own org.
create policy org_select on organizations
  for select to authenticated
  using (id = auth_org_id());

-- profiles: see teammates in the same org; update your own row.
create policy profiles_select on profiles
  for select to authenticated
  using (org_id = auth_org_id());
create policy profiles_update_self on profiles
  for update to authenticated
  using (id = auth.uid());

-- Generic org-scoped CRUD for all operational tables.
-- (Role-based refinement — e.g. only managers may delete — can be layered on
--  later; Phase 1 grants org members full CRUD within their org.)
do $$
declare t text;
begin
  foreach t in array array[
    'properties','leads','conference_rooms','room_bookings','site_visits',
    'deals','activities','emails','notifications'
  ]
  loop
    execute format($p$
      create policy %1$s_select on %1$s for select to authenticated
        using (org_id = auth_org_id());
      create policy %1$s_insert on %1$s for insert to authenticated
        with check (org_id = auth_org_id());
      create policy %1$s_update on %1$s for update to authenticated
        using (org_id = auth_org_id()) with check (org_id = auth_org_id());
      create policy %1$s_delete on %1$s for delete to authenticated
        using (org_id = auth_org_id());
    $p$, t);
  end loop;
end $$;

-- Child tables scoped through their parent.
create policy property_images_all on property_images
  for all to authenticated
  using (exists (select 1 from properties p where p.id = property_id and p.org_id = auth_org_id()))
  with check (exists (select 1 from properties p where p.id = property_id and p.org_id = auth_org_id()));

create policy lead_requirements_all on lead_requirements
  for all to authenticated
  using (exists (select 1 from leads l where l.id = lead_id and l.org_id = auth_org_id()))
  with check (exists (select 1 from leads l where l.id = lead_id and l.org_id = auth_org_id()));

-- audit_logs: readable within org, insert-only for members.
create policy audit_select on audit_logs
  for select to authenticated using (org_id = auth_org_id());
create policy audit_insert on audit_logs
  for insert to authenticated with check (org_id = auth_org_id());
