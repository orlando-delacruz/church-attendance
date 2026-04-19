// src/pages/HistoryPage.jsx
import { useNavigate } from 'react-router-dom'
import styled from 'styled-components'
import Layout from '../components/Layout'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import Swal from 'sweetalert2'
import { getAllSessions, deleteSession } from '../services/historyService'

function HistoryPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ['all-sessions'],
    queryFn: getAllSessions,
  })

  const { mutate: handleDeleteSession } = useMutation({
    mutationFn: (sessionId) => deleteSession(sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries(['all-sessions'])
      queryClient.invalidateQueries(['recent-sessions'])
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
    if (result.isConfirmed) {
      handleDeleteSession(session.id)
    }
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
      <BackButton onClick={() => navigate('/dashboard')}>← Back</BackButton>
      <PageTitle>Attendance History</PageTitle>
      <PageSubtitle>Details on recent attendance</PageSubtitle>

      {isLoading && <LoadingText>Loading...</LoadingText>}

      <SessionList>
        {sessions.map((session) => {
          const totals = computeTotals(session)
          return (
            <SessionCard key={session.id} onClick={() => navigate(`/history/${session.id}`)}>
              <SessionDate>{formatDate(session.date)}</SessionDate>
              <SessionStats>
                <StatItem>Total: <strong>{totals.total}</strong></StatItem>
                <StatItem>Youth: <strong>{totals.youth}</strong></StatItem>
                <StatItem>Adult: <strong>{totals.adult}</strong></StatItem>
                <StatItem>Children: <strong>{totals.children}</strong></StatItem>
              </SessionStats>
              <ChevronIcon>›</ChevronIcon>
              <DeleteSessionButton
                onClick={(e) => {
                  e.stopPropagation()
                  confirmDeleteSession(session)
                }}
              >
                🗑
              </DeleteSessionButton>
            </SessionCard>
          )
        })}
      </SessionList>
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

const PageSubtitle = styled.p`
  font-size: 13px;
  color: #6b7280;
  margin-bottom: 20px;
`

const SessionList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`

const SessionCard = styled.div`
  background: white;
  border-radius: 12px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 8px;
  position: relative;

  &:hover {
    background: #f9fafb;
  }
`

const SessionDate = styled.p`
  font-size: 15px;
  font-weight: 600;
  color: #1a1a2e;
`

const SessionStats = styled.div`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
`

const StatItem = styled.p`
  font-size: 13px;
  color: #6b7280;

  strong {
    color: #1a1a2e;
  }
`

const ChevronIcon = styled.span`
  position: absolute;
  right: 16px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 20px;
  color: #9ca3af;
`

const DeleteSessionButton = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  font-size: 14px;
  color: #ef4444;
  position: absolute;
  right: 40px;
  top: 50%;
  transform: translateY(-50%);
`

const LoadingText = styled.p`
  color: #6b7280;
  text-align: center;
  padding: 20px;
`

export default HistoryPage