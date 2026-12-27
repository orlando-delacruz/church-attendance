-- READ ONLY. Changes nothing. Returns one row with database structure and counts.
-- No member or family names are included.
with app_tables(name) as (
    values ('families'), ('members'), ('attendance_sessions'), ('attendance_records')
)
select jsonb_pretty(jsonb_build_object(
    'columns', (
        select jsonb_agg(jsonb_build_object(
            'table', table_name, 'column', column_name, 'type', data_type,
            'nullable', is_nullable, 'default', column_default, 'identity', identity_generation
        ) order by table_name, ordinal_position)
        from information_schema.columns
        where table_schema = 'public' and table_name in (select name from app_tables)
    ),
    'constraints', (
        select jsonb_agg(jsonb_build_object(
            'table', c.relname, 'name', k.conname, 'rule', pg_get_constraintdef(k.oid)
        ) order by c.relname, k.conname)
        from pg_constraint k
        join pg_class c on c.oid = k.conrelid
        join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relname in (select name from app_tables)
    ),
    'indexes', (
        select jsonb_agg(indexdef order by indexname)
        from pg_indexes
        where schemaname = 'public' and tablename in (select name from app_tables)
    ),
    'row_security', (
        select jsonb_object_agg(c.relname, c.relrowsecurity)
        from pg_class c
        join pg_namespace n on n.oid = c.relnamespace
        where n.nspname = 'public' and c.relname in (select name from app_tables)
    ),
    'policies', (
        select jsonb_agg(jsonb_build_object(
            'table', tablename, 'name', policyname, 'for', cmd, 'roles', roles,
            'using', qual, 'check', with_check
        ) order by tablename, policyname)
        from pg_policies
        where schemaname = 'public' and tablename in (select name from app_tables)
    ),
    'triggers', (
        select jsonb_agg(jsonb_build_object('table', event_object_table, 'name', trigger_name))
        from information_schema.triggers
        where event_object_schema = 'public' and event_object_table in (select name from app_tables)
    ),
    'duplicate_dates', (
        select jsonb_agg(jsonb_build_object('date', date, 'sessions', total) order by date)
        from (
            select date, count(*) as total
            from public.attendance_sessions group by date having count(*) > 1
        ) d
    ),
    'duplicate_records', (
        select count(*) from (
            select 1 from public.attendance_records
            group by session_id, member_id having count(*) > 1
        ) r
    ),
    'row_counts', jsonb_build_object(
        'families', (select count(*) from public.families),
        'members', (select count(*) from public.members),
        'attendance_sessions', (select count(*) from public.attendance_sessions),
        'attendance_records', (select count(*) from public.attendance_records)
    )
)) as offline_check;
