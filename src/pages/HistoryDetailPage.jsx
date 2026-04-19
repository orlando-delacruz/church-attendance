// src/pages/HistoryDetailPage.jsx
import { useState, useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import styled from 'styled-components'
import { useQuery } from '@tanstack/react-query'
import Layout from '../components/Layout'
import { getSessionDetail } from '../services/historyService'

function HistoryDetailPage() {
  const navigate = useNavigate()
  const { sessionId } = useParams()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  const { data: session, isLoading } = useQuery({
    queryKey: ['session-detail', sessionId],
    queryFn: () => getSessionDetail(sessionId),
  })

  const formatDate = (dateStr) => {
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
      month: 'long', day: 'numeric', year: 'numeric'
    })
  }

  const presentRecords = useMemo(() => {
    return session?.attendance_records?.filter(r => r.present) || []
  }, [session])

  const groupedMembers = useMemo(() => {
    const filtered = presentRecords.filter((r) => {
      const matchSearch = r.members?.name.toLowerCase().includes(search.toLowerCase())
      const matchFilter = filter === 'All' || r.members?.category === filter
      return matchSearch && matchFilter
    })

    return filtered.reduce((groups, record) => {
      const familyName = record.members?.families?.family_name || 'Others'
      if (!groups[familyName]) groups[familyName] = []
      groups[familyName].push(record.members)
      return groups
    }, {})
  }, [presentRecords, search, filter])

  const totals = useMemo(() => ({
    total: presentRecords.length,
    youth: presentRecords.filter(r => r.members?.category === 'Youth').length,
    adult: presentRecords.filter(r => r.members?.category === 'Adult').length,
    children: presentRecords.filter(r => r.members?.category === 'Children').length,
  }), [presentRecords])

  return (
    <Layout>
      <BackButton onClick={() => navigate('/history')}>← Back</BackButton>
      <PageTitle>History Detail</PageTitle>
      {session && <PageDate>{formatDate(session.date)}</PageDate>}

      {/* Summary */}
      {!isLoading && (
        <SummaryCard>
          <StatItem>Total: <strong>{totals.total}</strong></StatItem>
          <StatItem>Youth: <strong>{totals.youth}</strong></StatItem>
          <StatItem>Adult: <strong>{totals.adult}</strong></StatItem>
          <StatItem>Children: <strong>{totals.children}</strong></StatItem>
        </SummaryCard>
      )}

      <SearchInput
        placeholder="Search member..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <FilterRow>
        {['All', 'Youth', 'Adult', 'Children'].map((f) => (
          <FilterButton
            key={f}
            active={filter === f}
            onClick={() => setFilter(f)}
          >
            {f}
          </FilterButton>
        ))}
      </FilterRow>

      {isLoading && <LoadingText>Loading...</LoadingText>}

      <MemberList>
        {Object.entries(groupedMembers).map(([familyName, members]) => (
          <FamilyGroup key={familyName}>
            <FamilyName>{familyName}</FamilyName>
            {members.map((member) => (
              <MemberItem key={member.id}>
                <MemberName>{member.name}</MemberName>
                <MemberCategory>({member.category})</MemberCategory>
              </MemberItem>
            ))}
          </FamilyGroup>
        ))}

        {!isLoading && Object.keys(groupedMembers).length === 0 && (
          <EmptyText>Walang nahanap na members.</EmptyText>
        )}
      </MemberList>
    </Layout>
  )
}

const BackButton = styled.button`
  background: none;
  border: none;
  color: #4f46e5;
  font-size: 14px;
  cursor: pointer;
  padding: 0;
  margin-bottom: 8px;
`

const PageTitle = styled.h2`
  font-size: 20px;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 4px;
`

const PageDate = styled.p`
  font-size: 13px;
  color: #6b7280;
  margin-bottom: 16px;
`

const SummaryCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 16px;
`

const StatItem = styled.p`
  font-size: 13px;
  color: #6b7280;

  strong {
    color: #1a1a2e;
  }
`

const SearchInput = styled.input`
  width: 100%;
  padding: 10px 14px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  margin-bottom: 12px;
  box-sizing: border-box;

  &:focus {
    border-color: #4f46e5;
  }
`

const FilterRow = styled.div`
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
`

const FilterButton = styled.button`
  padding: 6px 14px;
  border-radius: 20px;
  border: 1px solid ${p => p.active ? '#4f46e5' : '#d1d5db'};
  background: ${p => p.active ? '#4f46e5' : 'white'};
  color: ${p => p.active ? 'white' : '#6b7280'};
  font-size: 13px;
  cursor: pointer;
`

const MemberList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-bottom: 40px;
`

const FamilyGroup = styled.div``

const FamilyName = styled.p`
  font-size: 13px;
  font-weight: 600;
  color: #6b7280;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 8px;
`

const MemberItem = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  padding: 12px 16px;
  margin-bottom: 8px;
`

const MemberName = styled.p`
  font-size: 14px;
  font-weight: 500;
  color: #1a1a2e;
`

const MemberCategory = styled.p`
  font-size: 12px;
  color: #6b7280;
`

const EmptyText = styled.p`
  text-align: center;
  color: #9ca3af;
  padding: 20px;
`

const LoadingText = styled.p`
  color: #6b7280;
  text-align: center;
  padding: 20px;
`

export default HistoryDetailPage