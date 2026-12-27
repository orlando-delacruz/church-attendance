// src/pages/HistoryPage.jsx
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Icon } from '@iconify/react'
import Layout from '../../components/layout'
import { getAllSessions, deleteSession } from '../../services/historyService'
import { LoadingSpinner } from '../../components/loading/loading'

import LoadError from '../../components/LoadError'

import { confirmDelete, showSuccess } from '../../lib/dialogs'
import { formatDate, sessionTotals } from '../../lib/format'
import * as S from './HistoryPage.styled'

function HistoryPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: sessions = [], isLoading, isLoadingError, refetch } = useQuery({
    queryKey: ['all-sessions'],
    queryFn: getAllSessions,
  })

  const { mutate: handleDeleteSession } = useMutation({
    mutationFn: (sessionId) => deleteSession(sessionId),
    onSuccess: () => {
      for (const key of ['all-sessions', 'recent-sessions', 'today-session', 'session-detail']) {
        queryClient.invalidateQueries({ queryKey: [key] })
      }
      showSuccess('Session Deleted!')
    }
  })

  const confirmDeleteSession = async (session) => {
    const confirmed = await confirmDelete('Delete attendance?', `Attendance for ${formatDate(session.date)} will be permanently removed.`)
    if (confirmed) handleDeleteSession(session.id)
  }

  return (
    <Layout>
      <S.PageWrapper>

        {/* Back */}
        <S.BackButton onClick={() => navigate(-1)}>
          <S.BackIconWrap>
            <Icon icon="mdi:chevron-left" width={14} color="#fff" />
          </S.BackIconWrap>
          Back
        </S.BackButton>

        {/* Header */}
        <S.PageHeader>
          <S.HeaderIconWrap>
            <Icon icon="material-symbols:history" width={40} color="#F9A825" />
          </S.HeaderIconWrap>
          <S.HeaderText>
            <S.PageTitle>Attendance History</S.PageTitle>
            <S.PageSubtitle>Details on recent attendance</S.PageSubtitle>
          </S.HeaderText>
        </S.PageHeader>

        {/* Content */}
        <S.ContentSection>
          <S.SectionTitleRow>
            <Icon icon="mdi:clock-outline" width={20} color="#F9A825" />
            <S.SectionTitle>Recent</S.SectionTitle>
          </S.SectionTitleRow>

          {isLoading && <LoadingSpinner size={40} />}

          {isLoadingError && <LoadError onRetry={refetch} />}

          <S.SessionList>
            {sessions.map((session) => {
              const totals = sessionTotals(session)
              return (
                <S.SessionCard
                  key={session.id}
                  onClick={() => navigate(`/history/${session.id}`)}
                >
                  <S.SessionCardHeader>
                    <S.SessionDate>{formatDate(session.date)}</S.SessionDate>
                    <S.CardActions>
                      <S.IconBtn
                        onClick={(e) => {
                          e.stopPropagation()
                          navigate(`/history/${session.id}`)
                        }}
                        title="View details"
                      >
                        <Icon icon="mdi:chevron-right" width={16} />
                      </S.IconBtn>
                      <S.IconBtn
                        $danger
                        onClick={(e) => {
                          e.stopPropagation()
                          confirmDeleteSession(session)
                        }}
                        title="Delete session"
                      >
                        <Icon icon="mdi:trash-can-outline" width={16} />
                      </S.IconBtn>
                    </S.CardActions>
                  </S.SessionCardHeader>

                  <S.StatsDivider>
                    <S.TotalRow>
                      <S.TotalText>Total: {totals.total}</S.TotalText>
                    </S.TotalRow>
                    <S.BreakdownList>
                      <S.BreakdownItem>
                        <S.BreakdownText>Youth: {totals.youth}</S.BreakdownText>
                      </S.BreakdownItem>
                      <S.BreakdownItem>
                        <S.BreakdownText>Adult: {totals.adult}</S.BreakdownText>
                      </S.BreakdownItem>
                      <S.BreakdownItem>
                        <S.BreakdownText>Children: {totals.children}</S.BreakdownText>
                      </S.BreakdownItem>
                    </S.BreakdownList>
                  </S.StatsDivider>
                </S.SessionCard>
              )
            })}
          </S.SessionList>
        </S.ContentSection>

      </S.PageWrapper>
    </Layout>
  )
}

export default HistoryPage