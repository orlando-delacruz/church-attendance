-- Back to the three fixed categories. People in any added category become Adult.
-- Only for use together with an app version from before categories.
begin;

alter table public.members drop constraint if exists members_category_fkey;
update public.members set category = 'Adult' where category not in ('Youth', 'Adult', 'Children');
alter table public.members
    add constraint members_category_check check (category in ('Youth', 'Adult', 'Children'));
drop function if exists public.delete_category(text, text);
drop function if exists public.sort_categories(text[]);
drop table if exists public.categories;

commit;
