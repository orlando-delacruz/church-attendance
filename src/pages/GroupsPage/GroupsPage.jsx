import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import Layout from '../../components/layout'
import { PageHeader } from '../../components/layout/Page'
import { Body } from '../../components/layout/Page.styled'
import LoadError from '../../components/LoadError'
import PeopleTabs from '../../components/PeopleTabs'
import EmptyState from '../../components/ui/EmptyState'
import { GroupThumb } from '../../components/ui/GroupPhoto'
import Icon from '../../components/ui/Icon'
import Skeleton from '../../components/ui/Skeleton'
import { confirmDelete, confirmDuplicate, confirmMove } from '../../lib/dialogs'
import { useMedia } from '../../lib/useMedia'
import { useSave } from '../../lib/useSave'
import {
    getGroups, saveGroup, deleteGroup, setGroupMembers, savePosition, deletePosition,
} from '../../services/groupsService'
import * as M from '../MembersPage/MemberPage.styled'
import ChooseSheet from './ChooseSheet'
import GroupSheet from './GroupSheet'
import GroupView, { PeopleList } from './GroupView'
import PositionSheet from './PositionSheet'
import * as S from './GroupsPage.styled'

const count = (n, one, many) => `${n} ${n === 1 ? one : many}`
const NO_GROUP = 'none'

// /groups lists them, /groups/:groupId shows one. A computer shows both side by side.
function GroupsPage() {
    const queryClient = useQueryClient()
    const navigate = useNavigate()
    const { groupId } = useParams()
    const wide = useMedia('(min-width: 900px)')
    // null, or { type: 'group' | 'position' | 'choose', group?, position? }
    const [sheet, setSheet] = useState(null)
    const close = () => setSheet(null)

    const { data, isLoading, isLoadingError, refetch } = useQuery({ queryKey: ['groups'], queryFn: getGroups })
    const groups = data?.groups ?? []
    const ungrouped = data?.ungrouped ?? []

    const { mutate: keepGroup, isPending: savingGroup } = useSave(saveGroup, 'Group Saved!', close)
    const { mutate: removeGroup } = useSave(deleteGroup, 'Group Deleted!', () => {
        close()
        navigate('/groups', { replace: true })
    })
    const { mutate: keepMembers, isPending: savingMembers } = useSave(
        ({ id, memberIds }) => setGroupMembers(id, memberIds), 'People Saved!', close)
    const { mutate: keepPosition, isPending: savingPosition } = useSave(savePosition, 'Position Saved!', close)
    const { mutate: removePosition } = useSave(deletePosition, 'Position Deleted!', close)

    // isMutating is up to date at once, unlike isPending: stops a second fast submit.
    const idle = () => !queryClient.isMutating()

    const submitGroup = async ({ name, photo }) => {
        const { group } = sheet
        if (!idle()) return
        if (!(await confirmDuplicate('Group', name, groups, group?.id)) || !idle()) return
        keepGroup({ id: group?.id, name, photo })
    }

    const submitPosition = async ({ name, memberIds }) => {
        const { group, position } = sheet
        if (!idle()) return
        if (!(await confirmDuplicate('Position', name, group.positions, position?.id)) || !idle()) return
        keepPosition({ id: position?.id, groupId: group.id, name, memberIds })
    }

    const submitMembers = async (memberIds) => {
        const { group } = sheet
        if (!idle()) return
        // Anyone leaving a group loses the positions held there.
        const losers = data.people.filter((p) => {
            const leaves = p.group_id === group.id ? !memberIds.includes(p.id) : memberIds.includes(p.id)
            const from = groups.find((g) => g.id === p.group_id)
            return leaves && from?.positions.some((x) => x.member_ids.includes(p.id))
        })
        if (losers.length && (!(await confirmMove(losers.map((p) => p.name))) || !idle())) return
        keepMembers({ id: group.id, memberIds })
    }

    const askDeleteGroup = async () => {
        const { group } = sheet
        const text = 'Its positions will be deleted. Its people and their attendance stay, with no group.'
        if (await confirmDelete(`Delete the ${group.name} group?`, text)) removeGroup(group.id)
    }

    const askDeletePosition = async () => {
        const { position } = sheet
        if (await confirmDelete(`Delete ${position.name}?`, 'You cannot undo this.')) removePosition(position.id)
    }

    const selected = groups.find((g) => g.id === groupId)
    const showNoGroup = groupId === NO_GROUP && ungrouped.length > 0
    // On a computer something is always shown on the right.
    const current = selected ?? (wide && !showNoGroup ? groups[0] : undefined)
    const single = !wide && Boolean(selected || showNoGroup)
    const title = single ? (selected?.name ?? 'No group') : 'People'
    const total = data?.people.length ?? 0

    // A deleted group, or an old link.
    if (data && groupId && !selected && !showNoGroup) return <Navigate to="/groups" replace />

    const view = current ? (
        <GroupView
            group={current}
            onPosition={(position) => setSheet({ type: 'position', group: current, position })}
            onChoose={() => setSheet({ type: 'choose', group: current })}
        />
    ) : (
        <S.Card aria-label="No group">
            <S.Head>
                <Icon name="people" />
                <h2>No group ({ungrouped.length})</h2>
            </S.Head>
            <PeopleList people={ungrouped} />
        </S.Card>
    )

    const editButton = (group) => (
        <M.Add type="button" aria-label={`Edit ${group.name} group`} onClick={() => setSheet({ type: 'group', group })}>
            <Icon name="pencil" size={19} />
            Edit
        </M.Add>
    )

    return (
        <Layout>
            <PageHeader
                title={title}
                subtitle={
                    !data ? undefined
                        : single ? count((selected?.members ?? ungrouped).length, 'person', 'people')
                            : `${count(total, 'person', 'people')}, ${count(groups.length, 'group', 'groups')}`
                }
                top={single && (
                    <S.Back type="button" onClick={() => navigate('/groups')}>
                        <Icon name="back" size={22} />
                        All groups
                    </S.Back>
                )}
                action={
                    single ? selected && editButton(selected) : (
                        <M.Add type="button" aria-label="Add group" onClick={() => setSheet({ type: 'group' })}>
                            <Icon name="plus" size={21} stroke={2.4} />
                            Add
                        </M.Add>
                    )
                }
            />
            <Body>
                {isLoadingError ? (
                    <LoadError onRetry={refetch} />
                ) : isLoading ? (
                    <Skeleton rows={4} />
                ) : single ? (
                    view
                ) : (
                    <>
                        <PeopleTabs current="Groups" />
                        {groups.length === 0 ? (
                            <EmptyState icon="folder" title="No groups yet" text="Add a group, then choose its people." />
                        ) : wide ? (
                            <S.Split>
                                <S.Side aria-label="Groups">
                                    <ul>
                                        {groups.map((g) => (
                                            <li key={g.id}>
                                                <Link to={`/groups/${g.id}`} aria-current={current?.id === g.id ? 'page' : undefined}>
                                                    <GroupThumb photo={g.photo} size={34} />
                                                    <span className="text">{g.name}</span>
                                                    <small>{g.members.length}</small>
                                                </Link>
                                            </li>
                                        ))}
                                        {ungrouped.length > 0 && (
                                            <li>
                                                <Link to={`/groups/${NO_GROUP}`} aria-current={current ? undefined : 'page'}>
                                                    <GroupThumb size={34} />
                                                    <span className="text">No group</span>
                                                    <small>{ungrouped.length}</small>
                                                </Link>
                                            </li>
                                        )}
                                    </ul>
                                </S.Side>
                                <S.Main>
                                    {current && (
                                        <S.Title>
                                            <h2>{current.name}</h2>
                                            <S.Pill type="button" aria-label={`Edit ${current.name} group`} onClick={() => setSheet({ type: 'group', group: current })}>
                                                <Icon name="pencil" size={17} />
                                                Edit group
                                            </S.Pill>
                                        </S.Title>
                                    )}
                                    {view}
                                </S.Main>
                            </S.Split>
                        ) : (
                            <>
                                <S.GroupList>
                                    {groups.map((g) => (
                                        <S.GroupLink as="li" key={g.id}>
                                            <Link to={`/groups/${g.id}`}>
                                                <GroupThumb photo={g.photo} />
                                                <span className="text">
                                                    <b>{g.name}</b>
                                                    <small>{count(g.members.length, 'person', 'people')}</small>
                                                </span>
                                                <Icon name="right" size={20} />
                                            </Link>
                                        </S.GroupLink>
                                    ))}
                                </S.GroupList>
                                {ungrouped.length > 0 && (
                                    <S.GroupLink>
                                        <Link to={`/groups/${NO_GROUP}`}>
                                            <GroupThumb />
                                            <span className="text">
                                                <b>No group</b>
                                                <small>{count(ungrouped.length, 'person', 'people')}</small>
                                            </span>
                                            <Icon name="right" size={20} />
                                        </Link>
                                    </S.GroupLink>
                                )}
                            </>
                        )}
                    </>
                )}
            </Body>

            {sheet?.type === 'group' && (
                <GroupSheet
                    key={sheet.group?.id ?? 'new'}
                    group={sheet.group}
                    busy={savingGroup}
                    onSave={submitGroup}
                    onDelete={askDeleteGroup}
                    onClose={close}
                />
            )}
            {sheet?.type === 'position' && (
                <PositionSheet
                    key={sheet.position?.id ?? 'new'}
                    position={sheet.position}
                    members={sheet.group.members}
                    busy={savingPosition}
                    onSave={submitPosition}
                    onDelete={askDeletePosition}
                    onClose={close}
                />
            )}
            {sheet?.type === 'choose' && (
                <ChooseSheet
                    group={sheet.group}
                    groups={groups}
                    people={data.people}
                    busy={savingMembers}
                    onSave={submitMembers}
                    onClose={close}
                />
            )}
        </Layout>
    )
}

export default GroupsPage
