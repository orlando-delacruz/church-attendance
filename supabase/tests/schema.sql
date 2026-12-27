create table public.families (id uuid primary key default gen_random_uuid(), family_name text not null, created_at timestamptz default now());
create table public.members (id uuid primary key default gen_random_uuid(), family_id uuid references public.families on delete cascade, name text not null,
    category text not null check (category in ('Youth', 'Adult', 'Children')), created_at timestamptz default now());
create table public.attendance_sessions (id uuid primary key default gen_random_uuid(), date date not null unique, created_at timestamptz default now());
create table public.attendance_records (id uuid primary key default gen_random_uuid(), session_id uuid references public.attendance_sessions on delete cascade,
    member_id uuid references public.members on delete cascade, present boolean default false, created_at timestamptz default now(), unique (session_id, member_id));
alter table public.families enable row level security;
alter table public.members enable row level security;
alter table public.attendance_sessions enable row level security;
alter table public.attendance_records enable row level security;
create policy "Allow all on families" on public.families for all to public using (true) with check (true);
create policy "Allow all on members" on public.members for all to public using (true) with check (true);
create policy "Allow all on attendance_sessions" on public.attendance_sessions for all to public using (true) with check (true);
create policy "Allow all on attendance_records" on public.attendance_records for all to public using (true) with check (true);
grant all on public.families, public.members, public.attendance_sessions, public.attendance_records to anon, authenticated;
