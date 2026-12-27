// src/pages/HistoryPage.jsx
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Icon } from '@iconify/react'
import Swal from 'sweetalert2'
import Layout from '../../components/layout'
import { getAllSessions, deleteSession } from '../../services/historyService'
import { LoadingSpinner } from '../../components/loading/loading'

import LoadError from '../../components/LoadError'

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
      Swal.fire({
        icon: 'success',
        title: 'Session Deleted!',
        showConfirmButton: false,
        timer: 1500,
        timerProgressBar: true,
      })
    }
  })

  const confirmDeleteSession = async (session) => {
    const result = await Swal.fire({
      title: 'Delete Session?',
      text: `Attendance record for ${formatDate(session.date)} will be permanently removed.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Yes, delete!',
      cancelButtonText: 'Cancel',
    })
    if (result.isConfirmed) handleDeleteSession(session.id)
  }

  const computeTotals = (session) => {
    const records = session.attendance_records?.filter(r => r.present) || []
    return {
      total: records.length,
      youth: records.filter(r => r.members?.category === 'Youth').length,
      adult: records.filter(r => r.members?.category === 'Adult').length,
      children: records.filter(r => r.members?.category === 'Children').length,
    }
  }

  const formatDate = (dateStr) => {
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
      month: 'long', day: 'numeric', year: 'numeric'
    })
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
              const totals = computeTotals(session)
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