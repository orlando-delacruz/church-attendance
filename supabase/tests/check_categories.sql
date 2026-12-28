-- Run after check_groups.sql and the categories migration. Any failed check raises an error.
insert into public.members (id, family_id, name, category) values
    ('00000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-0000000000f1', 'C', 'Children');

set role authenticated;
do $$
declare c uuid := '00000000-0000-0000-0000-000000000003';
begin
    insert into public.categories (id, name, plural, color, icon, sort) values ('j', 'Junior', 'Juniors', 'green', 'star', 4);
    update public.members set category = 'j' where id = c;
    begin
        update public.members set category = 'nothing' where id = c;
        assert false, 'unknown category';
    exception when foreign_key_violation then null;
    end;

    perform public.sort_categories(array['Adult', 'Youth', 'j', 'Children']);
    assert (select string_agg(id, ',' order by sort) from public.categories) = 'Adult,Youth,j,Children', 'order';

    begin
        perform public.delete_category('j', 'j');
        assert false, 'must move somewhere else';
    exception when others then
        assert sqlerrm = 'Choose another category for these people.', sqlerrm;
    end;
    perform public.delete_category('j', 'Youth');
    perform public.delete_category('j', 'Youth');
    assert (select category from public.members where id = c) = 'Youth', 'moved';
    assert (select count(*) from public.categories) = 3, 'gone';

    perform public.delete_category('Children', null);
    perform public.delete_category('Youth', 'Adult');
    begin
        perform public.delete_category('Adult', null);
        assert false, 'last category';
    exception when others then
        assert sqlerrm = 'The last category cannot be deleted.', sqlerrm;
    end;
end $$;

set role anon;
do $$
begin
    begin
        perform 1 from public.categories;
        assert false, 'anon must not read categories';
    exception when insufficient_privilege then null;
    end;
    begin
        perform public.delete_category('Adult', null);
        assert false, 'anon must not delete';
    exception when insufficient_privilege then null;
    end;
end $$;
reset role;
select 'ALL CATEGORY CHECKS PASSED';
