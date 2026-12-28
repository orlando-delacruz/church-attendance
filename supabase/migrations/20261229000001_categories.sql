-- Applied to the live database on 2026-12-28.
-- Categories become rows that can be added, changed and removed. No person record changes:
-- the three starting ids are the words the records already hold.
begin;

create table public.categories (
    id text primary key default gen_random_uuid()::text,
    name text not null,   -- one person: "Child"
    plural text not null, -- many: "Children"
    color text not null,
    icon text not null,
    sort integer not null default 0
);

insert into public.categories (id, name, plural, color, icon, sort) values
    ('Adult', 'Adult', 'Adults', 'teal', 'adult', 1),
    ('Youth', 'Youth', 'Youth', 'purple', 'youth', 2),
    ('Children', 'Child', 'Children', 'pink', 'child', 3);

alter table public.categories enable row level security;
create policy "Logged-in full access" on public.categories for all to authenticated using (true) with check (true);
revoke all on public.categories from anon;
grant select, insert, update, delete on public.categories to authenticated;

-- The fixed list of three, whatever it is called, gives way to the table.
do $$
declare rule record;
begin
    for rule in
        select conname from pg_constraint
        where conrelid = 'public.members'::regclass and contype = 'c' and pg_get_constraintdef(oid) ilike '%category%'
    loop
        execute format('alter table public.members drop constraint %I', rule.conname);
    end loop;
end $$;

alter table public.members
    add constraint members_category_fkey foreign key (category) references public.categories (id);

-- Moves the people and removes the category, all at once. Sending it twice is harmless.
create function public.delete_category(p_id text, p_move_to text)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
    if not exists (select 1 from public.categories where id = p_id) then
        return;
    end if;
    if not exists (select 1 from public.categories where id <> p_id) then
        raise exception 'The last category cannot be deleted.';
    end if;
    if exists (select 1 from public.members where category = p_id) then
        if p_move_to = p_id or not exists (select 1 from public.categories where id = p_move_to) then
            raise exception 'Choose another category for these people.';
        end if;
        update public.members set category = p_move_to where category = p_id;
    end if;
    delete from public.categories where id = p_id;
end;
$$;

create function public.sort_categories(p_ids text[])
returns void
language sql
security invoker
set search_path = ''
as $$
    update public.categories set sort = array_position(p_ids, id) where id = any (p_ids);
$$;

revoke execute on function public.delete_category(text, text) from public, anon;
revoke execute on function public.sort_categories(text[]) from public, anon;
grant execute on function public.delete_category(text, text) to authenticated;
grant execute on function public.sort_categories(text[]) to authenticated;

commit;
