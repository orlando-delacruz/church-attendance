import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import Layout from '../../components/layout'
import { PageHeader } from '../../components/layout/Page'
import { Body, Grid } from '../../components/layout/Page.styled'
import LoadError from '../../components/LoadError'
import Button from '../../components/ui/Button'
import FamilyCard from '../../components/ui/FamilyCard'
import GroupChips from '../../components/ui/GroupChips'
import GroupTiles from '../../components/ui/GroupTiles'
import Icon from '../../components/ui/Icon'
import PersonAvatar from '../../components/ui/PersonAvatar'
import SearchField from '../../components/ui/SearchField'
import Skeleton from '../../components/ui/Skeleton'
import { confirmDelete, showError, showSuccess } from '../../lib/dialogs'
import { cameText, formatDate, sessionTotals } from '../../lib/format'
import { GROUPS } from '../../lib/groups'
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
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const { sessionId } = useParams()
    const [search, setSearch] = useState('')
    const [filter, setFilter] = useState('All')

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
    const families = byFamily(
        present.filter((m) => m.name.toLowerCase().includes(query) && (filter === 'All' || m.category === filter))
    )
    const totals = session ? sessionTotals(session) : null

    // Exports the names now shown, so a search or group filter applies.
    const savePdf = async () => {
        try {
            const { exportDate } = await import('../../lib/pdf')
            exportDate(session.date, totals, families)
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
                        <GroupTiles totals={totals} />
                        <Button variant="soft" icon="download" onClick={savePdf}>Export PDF</Button>
                        <SearchField label="Search a name" value={search} onChange={setSearch} />
                        <GroupChips value={filter} onChange={setFilter} />
                        {families.length === 0 && <S.Note>No one found.</S.Note>}
                        <Grid>
                            {families.map((family) => (
                                <FamilyCard key={family.id} name={family.name}>
                                    {family.people.map((person) => {
                                        const group = GROUPS[person.category] || GROUPS.Adult
                                        return (
                                            <S.Person key={person.id} $color={group.color}>
                                                <PersonAvatar name={person.name} category={person.category} />
                                                <span>
                                                    <b>{person.name}</b>
                                                    <small>
                                                        <Icon name={group.icon} size={16} />
                                                        {group.one}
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
