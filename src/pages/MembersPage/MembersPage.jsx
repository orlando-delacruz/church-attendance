import { useState } from 'react'
import { useCategories } from '../../lib/useCategories'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import Layout from '../../components/layout'
import { PageHeader } from '../../components/layout/Page'
import { Body, Grid } from '../../components/layout/Page.styled'
import LoadError from '../../components/LoadError'
import PeopleTabs from '../../components/PeopleTabs'
import BottomSheet from '../../components/ui/BottomSheet'
import EmptyState from '../../components/ui/EmptyState'
import FamilyCard from '../../components/ui/FamilyCard'
import CategoryChips from '../../components/ui/CategoryChips'
import Icon from '../../components/ui/Icon'
import ListRow from '../../components/ui/ListRow'
import { Row } from '../../components/ui/ListRow.styled'
import PersonAvatar from '../../components/ui/PersonAvatar'
import SearchField from '../../components/ui/SearchField'
import Skeleton from '../../components/ui/Skeleton'
import { confirmDelete, confirmDuplicate, confirmMove } from '../../lib/dialogs'
import { useMedia } from '../../lib/useMedia'
import { useSave } from '../../lib/useSave'
import { getGroups } from '../../services/groupsService'
import {
    getFamilies, addFamily, editFamily, addMember, editMember, deleteMember, deleteFamily,
} from '../../services/membersService'
import FamilySheet from './FamilySheet'
import PeopleTable from './PeopleTable'
import PersonSheet from './PersonSheet'
import * as S from './MemberPage.styled'

const byName = (a, b) => a.name.localeCompare(b.name)
const count = (n, one, many) => `${n} ${n === 1 ? one : many}`

function MembersPage() {
    const { of: categoryOf } = useCategories()
    const queryClient = useQueryClient()
    const [search, setSearch] = useState('')
    const [filter, setFilter] = useState('All')
    // null, or { type: 'choice' | 'person' | 'family', member?, family? }
    const [sheet, setSheet] = useState(null)
    const close = () => setSheet(null)
    // Room for a family list beside a table.
    const wide = useMedia('(min-width: 900px)')

    const { data: families = [], isLoading, isLoadingError, refetch } = useQuery({
        queryKey: ['families'],
        queryFn: getFamilies,
    })

    const { data: groupData } = useQuery({ queryKey: ['groups'], queryFn: getGroups })
    const groups = groupData?.groups ?? []

    const { mutate: createFamily, isPending: addingFamily } = useSave((name) => addFamily(name), 'Family Added!', close)
    const { mutate: renameFamily, isPending: savingFamily } = useSave(({ id, name }) => editFamily(id, name), 'Family Updated!', close)
    const { mutate: removeFamily } = useSave((id) => deleteFamily(id), 'Family Deleted!', close)
    const { mutate: createMember, isPending: addingMember } = useSave(
        ({ familyId, name, category, groupId }) => addMember(familyId, name, category, groupId), 'Member Added!', close)
    const { mutate: updateMember, isPending: savingMember } = useSave(
        ({ id, familyId, name, category, groupId }) => editMember(id, name, category, familyId, groupId), 'Member Updated!', close)
    const { mutate: removeMember } = useSave((id) => deleteMember(id), 'Member Deleted!', close)

    // isMutating is up to date at once, unlike isPending: stops a second fast submit.
    const idle = () => !queryClient.isMutating()

    const saveFamily = async (name) => {
        const family = sheet.family
        if (!idle()) return
        if (!(await confirmDuplicate('Family', name, families, family?.id)) || !idle()) return
        if (family) renameFamily({ id: family.id, name })
        else createFamily(name)
    }

    const savePerson = async (values) => {
        const { member } = sheet
        if (!idle()) return
        const from = member && groups.find((g) => g.id === member.group_id)
        const holds = from?.positions.some((p) => p.member_ids.includes(member.id))
        if (holds && values.groupId !== from.id && (!(await confirmMove([member.name])) || !idle())) return
        if (member) updateMember({ id: member.id, ...values })
        else createMember(values)
    }

    const askDeleteMember = async () => {
        const { member } = sheet
        if (await confirmDelete(`Delete ${member.name}?`, 'You cannot undo this.')) removeMember(member.id)
    }

    const askDeleteFamily = async () => {
        const { family } = sheet
        const people = family.members?.length ?? 0
        const text = people
            ? `${count(people, 'person', 'people')} in it will be deleted too. You cannot undo this.`
            : 'You cannot undo this.'
        if (await confirmDelete(`Delete the ${family.family_name} family?`, text)) removeFamily(family.id)
    }

    const query = search.trim().toLowerCase()
    const shown = families
        .map((family) => {
            // Searching a family name shows everyone in it.
            const wholeFamily = family.family_name.toLowerCase().includes(query)
            const people = (family.members || [])
                .filter((m) => (wholeFamily || m.name.toLowerCase().includes(query)) && (filter === 'All' || m.category === filter))
                .sort(byName)
            return { family, people, wholeFamily }
        })
        // Families with nobody yet stay visible unless a group is chosen or the search misses them.
        .filter(({ family, people, wholeFamily }) =>
            people.length > 0 || (filter === 'All' && wholeFamily && !family.members?.length))

    const total = families.reduce((sum, f) => sum + (f.members?.length ?? 0), 0)

    return (
        <Layout>
            <PageHeader
                title="People"
                subtitle={isLoading || isLoadingError ? undefined : `${count(total, 'person', 'people')}, ${count(families.length, 'family', 'families')}`}
                action={
                    <S.Add type="button" onClick={() => setSheet({ type: 'choice' })}>
                        <Icon name="plus" size={21} stroke={2.4} />
                        Add
                    </S.Add>
                }
            />
            <Body>
                {isLoadingError ? (
                    <LoadError onRetry={refetch} />
                ) : isLoading ? (
                    <Skeleton rows={4} />
                ) : (
                    <>
                        <PeopleTabs current="Families" />
                        <S.Tools>
                            <SearchField label="Search a name" value={search} onChange={setSearch} />
                            <CategoryChips value={filter} onChange={setFilter} />
                        </S.Tools>

                        {families.length === 0 && (
                            <EmptyState icon="people" title="No one yet" text="Add a family first, then the people in it." />
                        )}
                        {families.length > 0 && shown.length === 0 && <S.Note>No one found.</S.Note>}

                        {wide ? (
                            shown.length > 0 && (
                                <PeopleTable
                                    shown={shown}
                                    onEditPerson={(member) => setSheet({ type: 'person', member })}
                                    onEditFamily={(family) => setSheet({ type: 'family', family })}
                                />
                            )
                        ) : (
                            <Grid>
                                {shown.map(({ family, people }) => (
                                    <FamilyCard
                                        key={family.id}
                                        name={family.family_name}
                                        action={
                                            <S.Edit type="button" aria-label={`Edit ${family.family_name} family`} onClick={() => setSheet({ type: 'family', family })}>
                                                <Icon name="pencil" size={18} />
                                                Edit
                                            </S.Edit>
                                        }
                                    >
                                        {people.length === 0 && <S.Note>No one in this family yet.</S.Note>}
                                        {people.map((member) => {
                                            const group = categoryOf(member.category)
                                            return (
                                                <Row type="button" key={member.id} onClick={() => setSheet({ type: 'person', member })}>
                                                    <PersonAvatar name={member.name} category={member.category} />
                                                    <span className="text">
                                                        <b>{member.name}</b>
                                                        <S.Group $color={group.color}>
                                                            <Icon name={group.icon} size={16} />
                                                            {member.group ? `${group.name}, ${member.group}` : group.name}
                                                        </S.Group>
                                                    </span>
                                                    <Icon name="right" size={20} />
                                                </Row>
                                            )
                                        })}
                                    </FamilyCard>
                                ))}
                            </Grid>
                        )}
                    </>
                )}
            </Body>

            {sheet?.type === 'choice' && (
                <BottomSheet title="Add new" onClose={close}>
                    <ListRow icon="user" tone="teal" title="A person" detail="Someone in a family" onClick={() => setSheet({ type: 'person' })} />
                    <ListRow icon="house" tone="gold" title="A family" detail="A new family name" onClick={() => setSheet({ type: 'family' })} />
                </BottomSheet>
            )}
            {sheet?.type === 'person' && (
                <PersonSheet
                    key={sheet.member?.id ?? 'new'}
                    member={sheet.member}
                    families={families}
                    groups={groups}
                    busy={addingMember || savingMember}
                    onSave={savePerson}
                    onDelete={askDeleteMember}
                    onClose={close}
                />
            )}
            {sheet?.type === 'family' && (
                <FamilySheet
                    key={sheet.family?.id ?? 'new'}
                    family={sheet.family}
                    busy={addingFamily || savingFamily}
                    onSave={saveFamily}
                    onDelete={askDeleteFamily}
                    onClose={close}
                />
            )}
        </Layout>
    )
}

export default MembersPage
