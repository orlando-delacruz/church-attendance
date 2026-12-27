-- Applied to the live database on 2026-12-27; sign-up was turned off the same day.
-- Before: anyone with the app's public key could read, change and delete everything without logging in.
-- After: only a logged-in account can. Turn off "Allow new users to sign up" too.
begin;

drop policy "Allow all on families" on public.families;
drop policy "Allow all on members" on public.members;
drop policy "Allow all on attendance_sessions" on public.attendance_sessions;
drop policy "Allow all on attendance_records" on public.attendance_records;

create policy "Logged-in full access" on public.families for all to authenticated using (true) with check (true);
create policy "Logged-in full access" on public.members for all to authenticated using (true) with check (true);
create policy "Logged-in full access" on public.attendance_sessions for all to authenticated using (true) with check (true);
create policy "Logged-in full access" on public.attendance_records for all to authenticated using (true) with check (true);

commit;
