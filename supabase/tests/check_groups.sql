-- Run after check.sql and the groups migration. Any failed check raises an error.
insert into public.groups (id, name) values
    ('00000000-0000-0000-0000-0000000000a1', 'One'),
    ('00000000-0000-0000-0000-0000000000a2', 'Two');

set role authenticated;
do $$
declare
    g1 uuid := '00000000-0000-0000-0000-0000000000a1';
    g2 uuid := '00000000-0000-0000-0000-0000000000a2';
    a uuid := '00000000-0000-0000-0000-000000000001';
    b uuid := '00000000-0000-0000-0000-000000000002';
    p uuid := '00000000-0000-0000-0000-0000000000b1';
begin
    perform public.set_group_members(g1, array[a]);
    perform public.set_group_members(g1, array[a]);
    assert (select count(*) from public.members where group_id = g1) = 1, 'one member';

    perform public.save_position(p, g1, 'Secretary', array[a, b]);
    perform public.save_position(p, g1, 'Secretary', array[a, b]);
    assert (select count(*) from public.positions) = 1, 'one position';
    assert (select count(*) from public.position_holders) = 1, 'a holder from outside the group is not accepted';

    update public.members set group_id = g2 where id = a;
    assert (select count(*) from public.position_holders) = 0, 'moving drops old positions';

    update public.members set group_id = g1 where id = a;
    perform public.save_position(p, g1, 'Secretary', array[a]);
    perform public.save_group_photo(g1, 'v1', 'data:image/jpeg;base64,AAAA');
    perform public.save_group_photo(g1, 'v1', 'data:image/jpeg;base64,AAAA');
    assert (select photo_version from public.groups where id = g1) = 'v1', 'photo version';
    begin
        perform public.save_group_photo(g1, 'v2', 'https://example.test/x.png');
        assert false, 'only a JPEG is stored';
    exception when check_violation then null;
    end;
    assert (select photo_version from public.groups where id = g1) = 'v1', 'a refused photo changes nothing';

    delete from public.groups where id = g1;
    assert (select count(*) from public.positions) = 0, 'positions go with the group';
    assert (select count(*) from public.position_holders) = 0, 'holders too';
    assert (select count(*) from public.group_photos) = 0, 'photo too';
    assert (select count(*) from public.members) = 2, 'people stay';
    assert (select group_id from public.members where id = a) is null, 'without a group';
    begin
        perform public.set_group_members(g1, array[a]);
        assert false, 'deleted group';
    exception when others then
        assert sqlerrm = 'This group was deleted.', sqlerrm;
    end;
    perform public.set_group_members(g2, array[b]);
    perform public.save_position(p, g2, 'Leader', array[b]);
    delete from public.members where id = b;
    assert (select count(*) from public.position_holders) = 0, 'a deleted person holds nothing';
end $$;

-- Without login: nothing visible, nothing changeable.
set role anon;
do $$
begin
    begin
        perform 1 from public.groups;
        assert false, 'anon must not read groups';
    exception when insufficient_privilege then null;
    end;
    begin
        perform 1 from public.group_photos;
        assert false, 'anon must not read photos';
    exception when insufficient_privilege then null;
    end;
    begin
        perform public.set_group_members('00000000-0000-0000-0000-0000000000a2', '{}');
        assert false, 'anon must not run functions';
    exception when insufficient_privilege then null;
    end;
end $$;
reset role;
select 'ALL GROUP CHECKS PASSED';
