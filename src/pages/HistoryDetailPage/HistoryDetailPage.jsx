import { useState } from 'react'
import { useCategories } from '../../lib/useCategories'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import Layout from '../../components/layout'
import { PageHeader } from '../../components/layout/Page'
import { Body, Grid } from '../../components/layout/Page.styled'
import LoadError from '../../components/LoadError'
import Button from '../../components/ui/Button'
import FamilyCard from '../../components/ui/FamilyCard'
import CategoryChips from '../../components/ui/CategoryChips'
import CategoryTiles from '../../components/ui/CategoryTiles'
import Icon from '../../components/ui/Icon'
import PersonAvatar from '../../components/ui/PersonAvatar'
import SearchField from '../../components/ui/SearchField'
import SelectField from '../../components/ui/SelectField'
import Skeleton from '../../components/ui/Skeleton'
import { confirmDelete, showError, showSuccess } from '../../lib/dialogs'
import { cameText, formatDate, groupTallies, NO_GROUP, sessionTotals } from '../../lib/format'
import ByGroup from './ByGroup'
import { deleteSession, getSessionDetail } from '../../services/historyService'
import * as S from './HistoryDetail.styled'

// Grouped by ID: two families can share a name.
const byFamily = (people) => {
    const families = new Map()
    for (const person of people) {
        const id = person.family_id ?? 'others'
        if (!families.has(id)) {
            families.set(id, { id, name: person.families?.family_name || 'Others', people: [] })
        }
        families.get(id).people.push(person)
    }
    for (const family of families.values()) family.people.sort((a, b) => a.name.localeCompare(b.name))
    return [...families.values()].sort((a, b) => a.name.localeCompare(b.name))
}

function HistoryDetailPage() {
    const { list: categories, of: categoryOf } = useCategories()
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const { sessionId } = useParams()
    const [search, setSearch] = useState('')
    const [filter, setFilter] = useState('All')
    // A group's name, or '' for everyone.
    const [group, setGroup] = useState('')

    const { data: session, isLoading, isLoadingError, refetch } = useQuery({
        queryKey: ['session-detail', sessionId],
        queryFn: () => getSessionDetail(sessionId),
        // Not kept after leaving, so a deleted date is never asked for again.
        gcTime: 0,
    })

    const { mutate: remove, isPending } = useMutation({
        mutationFn: () => deleteSession(sessionId),
        onSuccess: ({ queued }) => {
            // Leave first: this page's date no longer exists.
            navigate('/history')
            for (const key of ['all-sessions', 'recent-sessions', 'today-session']) {
                queryClient.invalidateQueries({ queryKey: [key] })
            }
            showSuccess(queued ? 'Saved on this phone' : 'Attendance Deleted!')
        },
    })

    const askDelete = async () => {
        const text = 'The attendance for this day will be gone. You cannot undo this.'
        if ((await confirmDelete(`Delete ${formatDate(session.date)}?`, text)) && !queryClient.isMutating()) remove()
    }

    const present = (session?.attendance_records || []).filter((r) => r.present && r.members).map((r) => r.members)
    const query = search.trim().toLowerCase()
    const shown = present.filter((m) =>
        m.name.toLowerCase().includes(query)
        && (filter === 'All' || m.category === filter)
        && (!group || (m.group ?? NO_GROUP) === group))
    const families = byFamily(shown)
    const tallies = groupTallies(session?.attendance_records || [])
    const azed = (people) => [...people].sort((a, b) => a.name.localeCompare(b.name))
    const totals = session ? sessionTotals(session) : null

    // Exports the names now shown, so a search or group filter applies.
    const savePdf = async () => {
        try {
            const { exportDate } = await import('../../lib/pdf')
            // With groups, the names are listed under each group.
            const sections = tallies.length
                ? tallies
                    .map(({ name }) => ({
                        title: `Group: ${name}`,
                        people: azed(shown.filter((m) => (m.group ?? NO_GROUP) === name)),
                    }))
                    .filter((s) => s.people.length)
                : families.map((f) => ({ title: `Family: ${f.name}`, people: f.people }))
            exportDate(session.date, totals, categories, sections, tallies)
        } catch (error) {
            showError(error)
        }
    }

    return (
        <Layout>
            <PageHeader
                title={session ? formatDate(session.date) : 'One date'}
                subtitle={totals ? `${totals.total} ${cameText(totals.total)}` : undefined}
                top={
                    <S.Actions>
                        <S.Back type="button" onClick={() => navigate('/history')}>
                            <Icon name="back" size={22} />
                            Back
                        </S.Back>
                        {session && (
                            <>
                                <S.Action type="button" onClick={() => navigate(`/attendance/take?date=${session.date}`)}>
                                    <Icon name="pencil" size={21} />
                                    Edit
                                </S.Action>
                                <S.Action type="button" $danger onClick={askDelete} disabled={isPending}>
                                    <Icon name="trash" size={21} />
                                    Delete
                                </S.Action>
                            </>
                        )}
                    </S.Actions>
                }
            />
            <Body>
                {isLoadingError ? (
                    <LoadError onRetry={refetch} />
                ) : isLoading ? (
                    <Skeleton rows={4} />
                ) : (
                    <>
                        <CategoryTiles totals={totals} />
                        {tallies.length > 0 && <ByGroup tallies={tallies} />}
                        <Button variant="soft" icon="download" onClick={savePdf}>Export PDF</Button>
                        <SearchField label="Search a name" value={search} onChange={setSearch} />
                        <CategoryChips value={filter} onChange={setFilter} />
                        {tallies.length > 0 && (
                            <SelectField label="Group" icon="folder" value={group} onChange={(e) => setGroup(e.target.value)}>
                                <option value="">All groups</option>
                                {tallies.map((t) => (
                                    <option key={t.name} value={t.name}>{t.name}</option>
                                ))}
                            </SelectField>
                        )}
                        {families.length === 0 && <S.Note>No one found.</S.Note>}
                        <Grid>
                            {families.map((family) => (
                                <FamilyCard key={family.id} name={family.name}>
                                    {family.people.map((person) => {
                                        const group = categoryOf(person.category)
                                        return (
                                            <S.Person key={person.id} $color={group.color}>
                                                <PersonAvatar name={person.name} category={person.category} />
                                                <span>
                                                    <b>{person.name}</b>
                                                    <small>
                                                        <Icon name={group.icon} size={16} />
                                                        {group.name}
                                                    </small>
                                                </span>
                                            </S.Person>
                                        )
                                    })}
                                </FamilyCard>
                            ))}
                        </Grid>
                    </>
                )}
            </Body>
        </Layout>
    )
}

export default HistoryDetailPage
