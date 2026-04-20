// src/pages/HistoryDetailPage.jsx
import { useState, useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Icon } from '@iconify/react'
import Layout from '../../components/layout'
import { getSessionDetail } from '../../services/historyService'
import { LoadingSpinner } from '../../components/loading/loading' 

import * as S from './HistoryDetail.styled'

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

  return (
    <Layout>
      <S.PageWrapper>

        {/* Back */}
        <S.BackButton onClick={() => navigate('/history')}>
          <S.BackIconWrap>
            <Icon icon="mdi:chevron-left" width={14} color="#fff" />
          </S.BackIconWrap>
          Back
        </S.BackButton>

        {/* Header */}
        <S.PageHeader>
          <Icon icon="mdi:clipboard-text-clock" width={40} color="#F9A825" />
          <S.HeaderText>
            <S.PageTitle>History Detail</S.PageTitle>
            {session && <S.PageDate>{formatDate(session.date)}</S.PageDate>}
          </S.HeaderText>
        </S.PageHeader>

        {/* Search */}
        <S.SearchRow>
          <S.SearchWrap>
            <S.SearchInput
              placeholder="Search member..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <S.SearchIconBtn>
              <Icon icon="mdi:magnify" width={20} color="#fff" />
            </S.SearchIconBtn>
          </S.SearchWrap>
        </S.SearchRow>

        {/* Filters */}
        <S.FilterRow>
          {['All', 'Youth', 'Adult', 'Children'].map((f) => (
            <S.FilterButton key={f} $active={filter === f} onClick={() => setFilter(f)}>
              {f}
            </S.FilterButton>
          ))}
        </S.FilterRow>

        {/* Members Section */}
        <S.MembersSection>
          <S.SectionTitleRow>
            <Icon icon="mdi:account-multiple" width={20} color="#F9A825" />
            <S.SectionTitle>Members</S.SectionTitle>
          </S.SectionTitleRow>

          {isLoading && <LoadingSpinner size={40} />}

          <S.MemberList>
            {Object.entries(groupedMembers).map(([familyName, members]) => (
              <S.FamilyCard key={familyName}>
                <S.FamilyName>{familyName}</S.FamilyName>
                <S.MemberDivider>
                  {members.map((member) => (
                    <S.MemberItem key={member.id}>
                      <S.MemberInfo>
                        <S.MemberName>{member.name}</S.MemberName>
                        <S.MemberCategory>({member.category})</S.MemberCategory>
                      </S.MemberInfo>
                      <S.PresentBadge>
                        <Icon icon="mdi:minus" width={13} />
                      </S.PresentBadge>
                    </S.MemberItem>
                  ))}
                </S.MemberDivider>
              </S.FamilyCard>
            ))}

            {!isLoading && Object.keys(groupedMembers).length === 0 && (
              <S.EmptyText>Walang nahanap na members.</S.EmptyText>
            )}
          </S.MemberList>
        </S.MembersSection>

      </S.PageWrapper>
    </Layout>
  )
}

export default HistoryDetailPage