import { Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { format } from 'date-fns'
import Layout from '../../components/layout'
import LoadError from '../../components/LoadError'
import Logo from '../../components/Logo'
import Scene from '../../components/Scene'
import SessionList from '../../components/SessionList'
import Button from '../../components/ui/Button'
import GroupTiles from '../../components/ui/GroupTiles'
import Icon from '../../components/ui/Icon'
import { IconTile } from '../../components/ui/ListRow'
import Skeleton from '../../components/ui/Skeleton'
import { cameText, formatDate, sessionTotals } from '../../lib/format'
import { supabase } from '../../lib/supabase'
import * as S from './DashboardPage.styled'

const getRecentSessions = async () => {
    const { data, error } = await supabase
        .from('attendance_sessions')
        .select(`*, attendance_records (present, members (category))`)
        .order('date', { ascending: false })
        .limit(5)

    if (error) throw error
    return data
}

function Summary({ title, session }) {
    const totals = sessionTotals(session)
    return (
        <S.Summary aria-label={title}>
            <header>
                <div>
                    <h2>{title}</h2>
                    <p>{formatDate(session.date)}</p>
                </div>
                <p className="total">
                    <strong>{totals.total}</strong>
                    {cameText(totals.total)}
                </p>
            </header>
            <GroupTiles totals={totals} />
        </S.Summary>
    )
}

function DashboardPage() {
    const navigate = useNavigate()
    const { data: sessions, isLoading, isLoadingError, refetch } = useQuery({
        queryKey: ['recent-sessions'],
        queryFn: getRecentSessions,
    })

    const now = new Date()
    const today = format(now, 'yyyy-MM-dd')
    // A session without records is a save that did not finish.
    const todayDone = sessions?.find((s) => s.date === today && s.attendance_records.length > 0)
    const earlier = sessions?.filter((s) => s.date < today) ?? []
    const [last, ...past] = earlier

    return (
        <Layout>
            <S.Hero>
                {/* The banner's shape differs a lot, so each size has its own framing
                    that keeps the church to the right of the greeting. */}
                <div className="art phone">
                    <Scene viewBox="-321 -26 629 368" />
                </div>
                <div className="art wide">
                    <Scene viewBox="-1268 -11 1617 333" align="xMaxYMax" />
                </div>
                <div className="words">
                    <p className="brand">
                        <Logo size={50} />
                        <b>Sabbath School<br />Attendance</b>
                    </p>
                    <h1>{now.getDay() === 6 ? 'Happy Sabbath!' : 'Welcome!'}</h1>
                    <p>{format(now, 'EEEE, MMMM d')}</p>
                </div>
            </S.Hero>

            <S.Content>
                {isLoadingError ? (
                    <LoadError onRetry={refetch} />
                ) : isLoading ? (
                    <Skeleton rows={4} />
                ) : (
                    <>
                        <S.Column>
                            <S.Today aria-label="Today">
                                <header>
                                    <IconTile name={todayDone ? 'check' : 'clip'} tone={todayDone ? 'green' : 'gold'} size={30} />
                                    <div>
                                        <h2>{todayDone ? 'Today is done' : 'Who is here today?'}</h2>
                                        <p>{todayDone ? 'Saved. You can still change it.' : 'Tap each name, then save.'}</p>
                                    </div>
                                </header>
                                <Button
                                    variant={todayDone ? 'soft' : 'accent'}
                                    icon={todayDone ? 'pencil' : 'clip'}
                                    block
                                    onClick={() => navigate('/attendance/take')}
                                >
                                    {todayDone ? 'Change attendance' : 'Take attendance'}
                                </Button>
                            </S.Today>
                            {todayDone && <Summary title="Today" session={todayDone} />}
                            {!todayDone && last && (
                                <Summary
                                    title={new Date(`${last.date}T00:00:00`).getDay() === 6 ? 'Last Sabbath' : 'Last time'}
                                    session={last}
                                />
                            )}
                        </S.Column>

                        {(todayDone ? earlier : past).length > 0 && (
                            <S.Column>
                                <S.Heading>
                                    <h2>Earlier</h2>
                                    <Link to="/history">
                                        See all <Icon name="right" size={18} />
                                    </Link>
                                </S.Heading>
                                <SessionList sessions={todayDone ? earlier : past} />
                            </S.Column>
                        )}
                    </>
                )}
            </S.Content>
        </Layout>
    )
}

export default DashboardPage
