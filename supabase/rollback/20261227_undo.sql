-- Puts the database back to how it was before the two 20261227 migrations. No data is touched.
begin;

drop function if exists public.save_attendance(date, uuid[]);

drop policy if exists "Logged-in full access" on public.families;
drop policy if exists "Logged-in full access" on public.members;
drop policy if exists "Logged-in full access" on public.attendance_sessions;
drop policy if exists "Logged-in full access" on public.attendance_records;

create policy "Allow all on families" on public.families for all to public using (true) with check (true);
create policy "Allow all on members" on public.members for all to public using (true) with check (true);
create policy "Allow all on attendance_sessions" on public.attendance_sessions for all to public using (true) with check (true);
create policy "Allow all on attendance_records" on public.attendance_records for all to public using (true) with check (true);

commit;
