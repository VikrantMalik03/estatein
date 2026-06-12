-- ============================================================================
-- Demo seed data (Indian market).
-- Run AFTER you have signed up once (so an organization exists).
-- Seeds into the most recently created organization.
-- ============================================================================

do $$
declare v_org uuid;
begin
  select id into v_org from organizations order by created_at desc limit 1;
  if v_org is null then
    raise exception 'No organization found. Sign up in the app first, then run this seed.';
  end if;

  -- Properties -------------------------------------------------------------
  insert into properties (org_id, name, builder, city, area, type, carpet_area, furnishing, price, price_type, parking, status, image) values
    (v_org,'Logix Cyber Park','Logix Group','Noida','Sector 62','Office',5200,'Semi-Furnished',5200000,'Lease',6,'Available','from-indigo-500 to-blue-500'),
    (v_org,'Lodha Bellissimo','Lodha Group','Mumbai','Powai','Apartment',1850,'Furnished',34000000,'Sale',2,'Available','from-emerald-500 to-teal-500'),
    (v_org,'Prestige Tech Park','Prestige Group','Bangalore','Whitefield','Office',8200,'Unfurnished',9800000,'Lease',10,'Reserved','from-amber-500 to-orange-500'),
    (v_org,'Brigade Orchards Villa','Brigade Group','Bangalore','Whitefield','Villa',4300,'Unfurnished',69500000,'Sale',3,'Available','from-rose-500 to-pink-500'),
    (v_org,'DLF CyberHub Retail','DLF Ltd','Delhi','Connaught Place','Retail',2600,'Unfurnished',7400000,'Lease',2,'Available','from-violet-500 to-purple-500'),
    (v_org,'Oberoi Three Sixty West','Oberoi Realty','Mumbai','Lower Parel','Apartment',2150,'Furnished',52000000,'Sale',2,'Available','from-sky-500 to-cyan-500'),
    (v_org,'Bhiwandi Logistics Bay','IndoSpace','Mumbai','Bhiwandi','Warehouse',12500,'Unfurnished',15000000,'Lease',8,'Available','from-indigo-500 to-blue-500'),
    (v_org,'Godrej Park Retreat Villa','Godrej Properties','Pune','Koregaon Park','Villa',6600,'Furnished',148000000,'Sale',4,'Reserved','from-emerald-500 to-teal-500');

  -- Conference rooms -------------------------------------------------------
  insert into conference_rooms (org_id, building, address, capacity, amenities, status) values
    (v_org,'Logix Cyber Park','Sector 62, Noida',12,array['Projector','Video Conferencing','Whiteboard'],'Active'),
    (v_org,'Prestige Tech Park','Whitefield, Bangalore',8,array['TV Screen','Whiteboard'],'Active'),
    (v_org,'One BKC','Bandra Kurla Complex, Mumbai',6,array['TV Screen','Video Conferencing'],'Active');

  -- Leads ------------------------------------------------------------------
  insert into leads (org_id, name, company, email, mobile, property_type, location, area, budget, purpose, stage, source, assigned_to, missing_info, created_at, last_contact) values
    (v_org,'Ahuja Industries','Ahuja Industries Pvt Ltd','procurement@ahujaind.in','+91 98200 17788','Office','Noida Sector 62','5,000 sqft',4800000,'Lease','New','Email','Rahul Verma',array['Budget','Timeline'],'2026-06-11','2026-06-11'),
    (v_org,'Nisha Rao',null,'nisha.rao@gmail.com','+91 99300 21145','Apartment','Powai, Mumbai','1,800 sqft',32000000,'Purchase','Qualified','Website','Ananya Iyer','{}','2026-06-10','2026-06-11'),
    (v_org,'Zenith Tech','Zenith Tech Solutions','admin@zenithtech.in','+91 80451 31200','Office','Whitefield, Bangalore','8,000 sqft',9600000,'Lease','Contacted','Email','Priya Sharma','{}','2026-06-09','2026-06-11'),
    (v_org,'Arjun Mehta',null,'arjun.mehta@outlook.com','+91 97778 44104','Villa','Whitefield, Bangalore','4,200 sqft',68000000,'Purchase','Site Visit','Manual','Vikram Singh','{}','2026-06-06','2026-06-10'),
    (v_org,'Bright Retail Co.','Bright Retail Co.','leasing@brightretail.in','+91 98101 96633','Retail','Connaught Place, Delhi','2,500 sqft',7200000,'Lease','Negotiation','Email','Rahul Verma','{}','2026-06-02','2026-06-11'),
    (v_org,'Fatima Sheikh',null,'fatima.sheikh@gmail.com','+91 90040 22995','Apartment','Lower Parel, Mumbai','2,100 sqft',51000000,'Purchase','Proposal Sent','Website','Ananya Iyer','{}','2026-05-28','2026-06-09'),
    (v_org,'Quantum Labs','Quantum Labs Pvt Ltd','ops@quantumlabs.in','+91 40882 77410','Office','HITEC City, Hyderabad','3,200 sqft',3600000,'Lease','Qualified','Email','Priya Sharma','{}','2026-06-08','2026-06-10'),
    (v_org,'Cedar Foods','Cedar Foods Trading','facilities@cedarfoods.in','+91 22209 99812','Warehouse','Bhiwandi, Mumbai','12,000 sqft',14400000,'Lease','New','Email','Rahul Verma',array['Lease/Purchase'],'2026-06-12','2026-06-12');

  -- Deals ------------------------------------------------------------------
  insert into deals (org_id, client, property, amount, brokerage, closing_date, status, employee, lost_reason) values
    (v_org,'Vertex Capital','Prestige Tech Park',9600000,480000,'2026-06-09','Won','Priya Sharma',null),
    (v_org,'Nisha Rao','Lodha Bellissimo',33000000,660000,'2026-06-05','Won','Ananya Iyer',null),
    (v_org,'Stellar Foods','Bhiwandi Logistics Bay',14400000,720000,'2026-05-30','Won','Rahul Verma',null),
    (v_org,'Karan Bhatia','Oberoi Three Sixty West',0,0,'2026-05-27','Lost','Vikram Singh','Competitor'),
    (v_org,'Horizon Media','Logix Cyber Park',4800000,240000,'2026-05-22','Won','Rahul Verma',null),
    (v_org,'Aisha Mansoor','Brigade Orchards Villa',0,0,'2026-05-18','Lost','Vikram Singh','Budget Issue');

  -- Site visits ------------------------------------------------------------
  insert into site_visits (org_id, property, client, employee, visit_date, visit_time, area) values
    (v_org,'Lodha Bellissimo','Nisha Rao','Ananya Iyer','2026-06-12','16:00','Powai, Mumbai'),
    (v_org,'Brigade Orchards Villa','Arjun Mehta','Vikram Singh','2026-06-13','11:00','Whitefield, Bangalore'),
    (v_org,'Logix Cyber Park','Zenith Tech','Priya Sharma','2026-06-13','14:30','Sector 62, Noida');

  -- Conference room bookings (link to the first room) ----------------------
  insert into room_bookings (org_id, room_id, title, company, employee, booking_date, start_time, end_time, status)
  select v_org, r.id, b.title, b.company, b.employee, b.bdate, b.bstart, b.bend, 'Booked'
  from (select id from conference_rooms where org_id = v_org and building = 'Logix Cyber Park' limit 1) r,
       (values
         ('Zenith Tech — lease walkthrough','Zenith Tech Solutions','Priya Sharma','2026-06-12'::date,'09:30'::time,'10:30'::time),
         ('Team pipeline review',null,'Rahul Verma','2026-06-12'::date,'11:00'::time,'12:00'::time),
         ('Ahuja Industries — proposal','Ahuja Industries Pvt Ltd','Rahul Verma','2026-06-12'::date,'14:00'::time,'15:30'::time)
       ) as b(title,company,employee,bdate,bstart,bend);

  -- Activities -------------------------------------------------------------
  insert into activities (org_id, type, title, detail, employee) values
    (v_org,'AI','Requirement extracted from email','Ahuja Industries — 5,000 sqft office, Noida Sector 62, Lease','System'),
    (v_org,'Email','Follow-up email sent','Asked Cedar Foods for lease vs. purchase preference','Rahul Verma'),
    (v_org,'Call','Call completed','Discussed budget with Zenith Tech Solutions (12 min)','Priya Sharma');

  raise notice 'Seed complete for organization %', v_org;
end $$;
