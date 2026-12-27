import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import Layout from '../../components/layout'
import { PageHeader } from '../../components/layout/Page'
import { Body, Card } from '../../components/layout/Page.styled'
import LoadError from '../../components/LoadError'
import SessionList from '../../components/SessionList'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import Skeleton from '../../components/ui/Skeleton'
import { sessionTotals } from '../../lib/format'
import { getAllSessions } from '../../services/historyService'
import ExportSheet from './ExportSheet'
import * as S from './HistoryPage.styled'

const day = (date) => new Date(`${date}T00:00:00`)
const month = (date) => day(date).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
const shortMonth = (date) => day(date).toLocaleDateString('en-US', { month: 'short' })

// Bars for the last seven saved dates, oldest first.
function Chart({ sessions }) {
    const bars = sessions.slice(0, 7).reverse().map((s) => ({ date: s.date, id: s.id, total: sessionTotals(s).total }))
    const most = Math.max(...bars.map((b) => b.total), 1)

    return (
        <Card>
            <S.ChartTitle>Last {bars.length === 1 ? 'saved date' : `${bars.length} saved dates`}</S.ChartTitle>
            <S.Bars>
                {bars.map((bar, i) => (
                    <li key={bar.id}>
                        <strong>{bar.total}</strong>
                        <S.Bar $latest={i === bars.length - 1} style={{ height: (bar.total / most) * 96 }} />
                        <span>{shortMonth(bar.date)}<br />{day(bar.date).getDate()}</span>
                    </li>
                ))}
            </S.Bars>
        </Card>
    )
}

// sessions are newest first, so each month stays in order.
const byMonth = (sessions) => {
    const months = new Map()
    for (const session of sessions) {
        const key = month(session.date)
        if (!months.has(key)) months.set(key, [])
        months.get(key).push(session)
    }
    return [...months]
}

function HistoryPage() {
    const navigate = useNavigate()
    const [exporting, setExporting] = useState(false)
    const { data: sessions = [], isLoading, isLoadingError, refetch } = useQuery({
        queryKey: ['all-sessions'],
        queryFn: getAllSessions,
    })

    return (
        <Layout>
            <PageHeader title="History" subtitle="See who came before" />
            <Body>
                {isLoadingError ? (
                    <LoadError onRetry={refetch} />
                ) : isLoading ? (
                    <Skeleton rows={4} />
                ) : sessions.length === 0 ? (
                    <EmptyState
                        icon="cal"
                        title="Nothing here yet"
                        text="Your saved dates will show here."
                        action={<Button variant="accent" icon="clip" onClick={() => navigate('/attendance/take')}>Take attendance</Button>}
                    />
                ) : (
                    <>
                        <Button variant="soft" icon="download" onClick={() => setExporting(true)}>Export PDF</Button>
                        <Chart sessions={sessions} />
                        {byMonth(sessions).map(([name, list]) => (
                            <S.Month key={name} aria-label={name}>
                                <h2>{name}</h2>
                                <SessionList sessions={list} />
                            </S.Month>
                        ))}
                    </>
                )}
            </Body>
            {exporting && <ExportSheet sessions={sessions} onClose={() => setExporting(false)} />}
        </Layout>
    )
}

export default HistoryPage
