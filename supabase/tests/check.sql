-- Run after schema.sql and the migrations. Any failed check raises an error.
insert into public.families (id, family_name) values ('00000000-0000-0000-0000-0000000000f1', 'Test');
insert into public.members (id, family_id, name, category) values
    ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-0000000000f1', 'A', 'Adult'),
    ('00000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-0000000000f1', 'B', 'Youth');

set role authenticated;
do $$
declare s1 uuid; s2 uuid;
begin
    s1 := public.save_attendance('2026-12-26', array['00000000-0000-0000-0000-000000000001']::uuid[]);
    s2 := public.save_attendance('2026-12-26', array['00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000099']::uuid[]);
    assert s1 = s2, 'same date must reuse the session';
    assert (select count(*) from public.attendance_sessions) = 1, 'one session';
    assert (select count(*) from public.attendance_records) = 2, 'one record per member';
    assert (select count(*) from public.attendance_records where present) = 1, 'unknown ids ignored';
    perform public.save_attendance('2026-12-26', '{}');
    assert (select count(*) from public.attendance_records where present) = 0, 'all absent';
end $$;

-- A failure midway must keep the old records.
reset role;
create function public.fail_insert() returns trigger language plpgsql as $$ begin raise exception 'boom'; end $$;
create trigger boom before insert on public.attendance_records for each row execute function public.fail_insert();
set role authenticated;
do $$
begin
    begin
        perform public.save_attendance('2026-12-26', array['00000000-0000-0000-0000-000000000001']::uuid[]);
        assert false, 'should have failed';
    exception when others then
        assert sqlerrm = 'boom', sqlerrm;
    end;
    assert (select count(*) from public.attendance_records) = 2, 'old records kept';
end $$;

-- Without login: nothing visible, nothing changeable.
set role anon;
do $$
begin
    assert (select count(*) from public.members) = 0, 'anon must see no members';
    delete from public.members;
    begin
        perform public.save_attendance('2026-12-26', '{}');
        assert false, 'anon must not run save';
    exception when insufficient_privilege then null;
    end;
end $$;
reset role;
do $$ begin assert (select count(*) from public.members) = 2, 'anon delete must do nothing'; end $$;
select 'ALL CHECKS PASSED';
