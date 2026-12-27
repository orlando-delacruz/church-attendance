-- Applied to the live database on 2026-12-27.
-- Saves one date's attendance completely or not at all. Sending it twice gives the same result.
-- security invoker: the caller's own access rules still apply.
create or replace function public.save_attendance(p_date date, p_present_ids uuid[])
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
    v_session uuid;
begin
    -- One row per date already exists as a unique rule; the update locks it while saving.
    insert into public.attendance_sessions as s (date)
    values (p_date)
    on conflict (date) do update set date = excluded.date
    returning s.id into v_session;

    delete from public.attendance_records where session_id = v_session;

    insert into public.attendance_records (session_id, member_id, present)
    select v_session, m.id, m.id = any (coalesce(p_present_ids, '{}'))
    from public.members m;

    return v_session;
end;
$$;

revoke execute on function public.save_attendance(date, uuid[]) from public, anon;
grant execute on function public.save_attendance(date, uuid[]) to authenticated;
