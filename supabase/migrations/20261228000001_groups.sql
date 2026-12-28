-- Applied to the live database on 2026-12-28.
-- Groups, their photo, their positions and who holds each one. Only adds; no existing data changes.
begin;

create table public.groups (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    photo_version text, -- changes with every new photo; null when there is none
    created_at timestamptz not null default now()
);

alter table public.members add column group_id uuid references public.groups on delete set null;
create index members_group_id on public.members (group_id);

create table public.positions (
    id uuid primary key default gen_random_uuid(),
    group_id uuid not null references public.groups on delete cascade,
    name text not null,
    created_at timestamptz not null default now()
);
create index positions_group_id on public.positions (group_id);

create table public.position_holders (
    id uuid primary key default gen_random_uuid(),
    position_id uuid not null references public.positions on delete cascade,
    member_id uuid not null references public.members on delete cascade,
    unique (position_id, member_id)
);
create index position_holders_member_id on public.position_holders (member_id);

-- Apart from groups, so a phone downloads a photo only when it changed.
create table public.group_photos (
    group_id uuid primary key references public.groups on delete cascade,
    data text not null check (data like 'data:image/jpeg;base64,%' and length(data) <= 1000000)
);

alter table public.groups enable row level security;
alter table public.positions enable row level security;
alter table public.position_holders enable row level security;
alter table public.group_photos enable row level security;
create policy "Logged-in full access" on public.groups for all to authenticated using (true) with check (true);
create policy "Logged-in full access" on public.positions for all to authenticated using (true) with check (true);
create policy "Logged-in full access" on public.position_holders for all to authenticated using (true) with check (true);
create policy "Logged-in full access" on public.group_photos for all to authenticated using (true) with check (true);
revoke all on public.groups, public.positions, public.position_holders, public.group_photos from anon;
grant select, insert, update, delete
    on public.groups, public.positions, public.position_holders, public.group_photos to authenticated;

-- A person who changes group no longer holds the old group's positions.
create function public.drop_old_positions()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
    delete from public.position_holders h
    using public.positions p
    where h.position_id = p.id and h.member_id = new.id and p.group_id is distinct from new.group_id;
    return new;
end;
$$;

create trigger members_group_changed
    after update of group_id on public.members
    for each row when (old.group_id is distinct from new.group_id)
    execute function public.drop_old_positions();

-- Each function saves all at once, and sending it twice gives the same result.
create function public.save_position(p_id uuid, p_group_id uuid, p_name text, p_member_ids uuid[])
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
    insert into public.positions (id, group_id, name)
    values (p_id, p_group_id, p_name)
    on conflict (id) do update set name = excluded.name, group_id = excluded.group_id;

    delete from public.position_holders where position_id = p_id;

    insert into public.position_holders (position_id, member_id)
    select p_id, m.id
    from public.members m
    where m.group_id = p_group_id and m.id = any (coalesce(p_member_ids, '{}'));
end;
$$;

create function public.set_group_members(p_group_id uuid, p_member_ids uuid[])
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
    if not exists (select 1 from public.groups where id = p_group_id) then
        raise exception 'This group was deleted.';
    end if;
    update public.members set group_id = null
    where group_id = p_group_id and not (id = any (coalesce(p_member_ids, '{}')));
    update public.members set group_id = p_group_id
    where id = any (coalesce(p_member_ids, '{}')) and group_id is distinct from p_group_id;
end;
$$;

-- p_data null removes the photo.
create function public.save_group_photo(p_group_id uuid, p_version text, p_data text)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
    update public.groups set photo_version = case when p_data is null then null else p_version end
    where id = p_group_id;
    if not found then
        raise exception 'This group was deleted.';
    end if;
    if p_data is null then
        delete from public.group_photos where group_id = p_group_id;
    else
        insert into public.group_photos (group_id, data) values (p_group_id, p_data)
        on conflict (group_id) do update set data = excluded.data;
    end if;
end;
$$;

revoke execute on function public.drop_old_positions() from public, anon;
revoke execute on function public.save_position(uuid, uuid, text, uuid[]) from public, anon;
revoke execute on function public.set_group_members(uuid, uuid[]) from public, anon;
revoke execute on function public.save_group_photo(uuid, text, text) from public, anon;
grant execute on function public.drop_old_positions() to authenticated;
grant execute on function public.save_position(uuid, uuid, text, uuid[]) to authenticated;
grant execute on function public.set_group_members(uuid, uuid[]) to authenticated;
grant execute on function public.save_group_photo(uuid, text, text) to authenticated;

commit;
