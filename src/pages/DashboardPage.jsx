// src/pages/DashboardPage.jsx
import { useNavigate } from 'react-router-dom'
import styled from 'styled-components'
import Layout from '../components/Layout'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

function DashboardPage() {
  const navigate = useNavigate()

  // Kunin ang pinakabagong attendance session
  const { data: recentSessions, isLoading } = useQuery({
    queryKey: ['recent-sessions'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('attendance_sessions')
        .select(`
          *,
          attendance_records (
            present,
            members (category)
          )
        `)
        .order('date', { ascending: false })
        .limit(5)

      if (error) throw error
      return data
    }
  })

  // I-compute ang totals per session
  const computeTotals = (session) => {
    const records = session.attendance_records?.filter(r => r.present) || []
    return {
      total: records.length,
      youth: records.filter(r => r.members?.category === 'Youth').length,
      adult: records.filter(r => r.members?.category === 'Adult').length,
      children: records.filter(r => r.members?.category === 'Children').length,
    }
  }

  const latestSession = recentSessions?.[0]
  const latestTotals = latestSession ? computeTotals(latestSession) : null

  const formatDate = (dateStr) => {
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
      month: 'long', day: 'numeric', year: 'numeric'
    })
  }

  return (
    <Layout>
      <PageTitle>Sabbath School Attendance</PageTitle>

      {/* Today's Summary */}
      <SectionTitle>Today's Summary</SectionTitle>
      <SummaryCard>
        <TotalPresent>
          <TotalLabel>Total Present</TotalLabel>
          <TotalNumber>{latestTotals?.total ?? '—'}</TotalNumber>
        </TotalPresent>
        <CategoryGrid>
          <CategoryItem>
            <CategoryNumber>{latestTotals?.youth ?? '—'}</CategoryNumber>
            <CategoryLabel>Youth</CategoryLabel>
          </CategoryItem>
          <CategoryItem>
            <CategoryNumber>{latestTotals?.adult ?? '—'}</CategoryNumber>
            <CategoryLabel>Adult</CategoryLabel>
          </CategoryItem>
          <CategoryItem>
            <CategoryNumber>{latestTotals?.children ?? '—'}</CategoryNumber>
            <CategoryLabel>Children</CategoryLabel>
          </CategoryItem>
        </CategoryGrid>
      </SummaryCard>

      {/* Action Buttons */}
      <ButtonRow>
        <ActionButton onClick={() => navigate('/attendance/take')}>
          Take Attendance
        </ActionButton>
        <ActionButton secondary onClick={() => navigate('/members')}>
          Members
        </ActionButton>
      </ButtonRow>

      {/* Recent Attendance */}
      <SectionHeader>
        <SectionTitle>Recent Attendance</SectionTitle>
        <ViewAllLink onClick={() => navigate('/history')}>View All History</ViewAllLink>
      </SectionHeader>

      <RecentList>
        {isLoading && <LoadingText>Loading...</LoadingText>}
        {recentSessions?.map((session) => {
          const totals = computeTotals(session)
          return (
            <RecentItem key={session.id} onClick={() => navigate(`/history/${session.id}`)}>
              <RecentDate>{formatDate(session.date)}</RecentDate>
              <RecentTotal>Total: {totals.total}</RecentTotal>
            </RecentItem>
          )
        })}
      </RecentList>
    </Layout>
  )
}

const PageTitle = styled.h2`
  font-size: 20px;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 16px;
`

const SectionTitle = styled.h3`
  font-size: 14px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 12px;
`

const SummaryCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  margin-bottom: 16px;
  display: flex;
  gap: 16px;
  align-items: center;
`

const TotalPresent = styled.div`
  text-align: center;
  padding-right: 16px;
  border-right: 1px solid #e5e7eb;
  min-width: 80px;
`

const TotalLabel = styled.p`
  font-size: 11px;
  color: #6b7280;
  margin-bottom: 4px;
`

const TotalNumber = styled.p`
  font-size: 36px;
  font-weight: 700;
  color: #4f46e5;
`

const CategoryGrid = styled.div`
  display: flex;
  gap: 16px;
  flex: 1;
  justify-content: space-around;
`

const CategoryItem = styled.div`
  text-align: center;
`

const CategoryNumber = styled.p`
  font-size: 24px;
  font-weight: 700;
  color: #1a1a2e;
`

const CategoryLabel = styled.p`
  font-size: 11px;
  color: #6b7280;
`

const ButtonRow = styled.div`
  display: flex;
  gap: 12px;
  margin-bottom: 24px;
`

const ActionButton = styled.button`
  flex: 1;
  padding: 12px;
  background-color: ${p => p.secondary ? 'white' : '#4f46e5'};
  color: ${p => p.secondary ? '#4f46e5' : 'white'};
  border: ${p => p.secondary ? '1px solid #4f46e5' : 'none'};
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    opacity: 0.9;
  }
`

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
`

const ViewAllLink = styled.span`
  font-size: 13px;
  color: #4f46e5;
  cursor: pointer;

  &:hover {
    text-decoration: underline;
  }
`

const RecentList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`

const RecentItem = styled.div`
  background: white;
  border-radius: 10px;
  padding: 14px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  cursor: pointer;

  &:hover {
    background: #f9fafb;
  }
`

const RecentDate = styled.p`
  font-size: 14px;
  color: #1a1a2e;
  font-weight: 500;
`

const RecentTotal = styled.p`
  font-size: 14px;
  color: #6b7280;
`

const LoadingText = styled.p`
  color: #6b7280;
  text-align: center;
  padding: 20px;
`

export default DashboardPage