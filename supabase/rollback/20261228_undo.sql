-- Removes the groups update. Groups, photos and positions are lost; people and attendance stay.
-- Only for use together with an app version from before groups.
begin;

drop function if exists public.save_group_photo(uuid, text, text);
drop function if exists public.set_group_members(uuid, uuid[]);
drop function if exists public.save_position(uuid, uuid, text, uuid[]);
drop trigger if exists members_group_changed on public.members;
drop function if exists public.drop_old_positions();
drop table if exists public.group_photos, public.position_holders, public.positions;
alter table public.members drop column if exists group_id;
drop table if exists public.groups;

commit;
