// src/pages/HistoryPage.jsx
import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { Icon } from '@iconify/react'
import Swal from 'sweetalert2'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import Layout from '../../components/layout'
import { getAllSessions, deleteSession } from '../../services/historyService'
import { LoadingSpinner } from '../../components/loading/loading'

import * as S from './HistoryPage.styled'

function HistoryPage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [showExportModal, setShowExportModal] = useState(false)
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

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

  // ── sessions inside the selected range ──────────────────────────────────────
  const filteredSessions = useMemo(() => {
    if (!dateFrom && !dateTo) return sessions
    return sessions.filter((s) => {
      const d = s.date // "YYYY-MM-DD"
      if (dateFrom && d < dateFrom) return false
      if (dateTo && d > dateTo) return false
      return true
    })
  }, [sessions, dateFrom, dateTo])

  // ── PDF export ───────────────────────────────────────────────────────────────
  const handleExportPDF = () => {
    if (filteredSessions.length === 0) {
      Swal.fire({
        icon: 'info',
        title: 'No Sessions Found',
        text: 'There are no sessions within the selected date range.',
        confirmButtonColor: '#F9A825',
      })
      return
    }

    const doc = new jsPDF()

    // Header band
    doc.setFillColor(28, 28, 28)
    doc.rect(0, 0, 210, 30, 'F')
    doc.setTextColor(249, 168, 37)
    doc.setFontSize(16)
    doc.setFont('helvetica', 'bold')
    doc.text('Attendance History Report', 14, 13)
    doc.setTextColor(180, 180, 180)
    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    const rangeLabel = dateFrom || dateTo
      ? `Period: ${dateFrom ? formatDate(dateFrom) : 'Start'} – ${dateTo ? formatDate(dateTo) : 'End'}`
      : 'Period: All time'
    doc.text(rangeLabel, 14, 22)
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 27)

    // Grand totals across all filtered sessions
    let grandTotal = 0, grandYouth = 0, grandAdult = 0, grandChildren = 0
    filteredSessions.forEach((s) => {
      const t = computeTotals(s)
      grandTotal += t.total
      grandYouth += t.youth
      grandAdult += t.adult
      grandChildren += t.children
    })

    doc.setTextColor(50, 50, 50)
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text('Overall Summary', 14, 42)

    autoTable(doc, {
      startY: 46,
      head: [['Category', 'Total Attendees']],
      body: [
        ['Youth', grandYouth],
        ['Adult', grandAdult],
        ['Children', grandChildren],
        ['Grand Total', grandTotal],
      ],
      theme: 'grid',
      headStyles: { fillColor: [249, 168, 37], textColor: 20, fontStyle: 'bold' },
      bodyStyles: { fontSize: 10 },
      columnStyles: { 1: { halign: 'center' } },
      margin: { left: 14, right: 14 },
    })

    // Per-session breakdown table
    let y = doc.lastAutoTable.finalY + 12
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(50, 50, 50)
    doc.text('Session Breakdown', 14, y)

    autoTable(doc, {
      startY: y + 4,
      head: [['Date', 'Youth', 'Adult', 'Children', 'Total']],
      body: filteredSessions.map((s) => {
        const t = computeTotals(s)
        return [formatDate(s.date), t.youth, t.adult, t.children, t.total]
      }),
      theme: 'striped',
      headStyles: { fillColor: [55, 55, 55], textColor: 249, fontStyle: 'bold' },
      bodyStyles: { fontSize: 10 },
      columnStyles: {
        1: { halign: 'center' },
        2: { halign: 'center' },
        3: { halign: 'center' },
        4: { halign: 'center', fontStyle: 'bold' },
      },
      margin: { left: 14, right: 14 },
    })

    // Page footers
    const pageCount = doc.internal.getNumberOfPages()
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i)
      doc.setFontSize(8)
      doc.setTextColor(150)
      doc.text(
        `Page ${i} of ${pageCount}`,
        105,
        doc.internal.pageSize.height - 8,
        { align: 'center' }
      )
    }

    const filename = dateFrom && dateTo
      ? `attendance-${dateFrom}-to-${dateTo}.pdf`
      : `attendance-all.pdf`
    doc.save(filename)
    setShowExportModal(false)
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

          {/* ── Export PDF button ── */}
          <S.ExportButton onClick={() => setShowExportModal(true)}>
            <Icon icon="mdi:file-pdf-box" width={18} />
            Export PDF
          </S.ExportButton>
        </S.PageHeader>

        {/* Content */}
        <S.ContentSection>
          <S.SectionTitleRow>
            <Icon icon="mdi:clock-outline" width={20} color="#F9A825" />
            <S.SectionTitle>Recent</S.SectionTitle>
          </S.SectionTitleRow>

          {isLoading && <LoadingSpinner size={40} />}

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
                        onClick={(e) => { e.stopPropagation(); navigate(`/history/${session.id}`) }}
                        title="View details"
                      >
                        <Icon icon="mdi:chevron-right" width={16} />
                      </S.IconBtn>
                      <S.IconBtn
                        $danger
                        onClick={(e) => { e.stopPropagation(); confirmDeleteSession(session) }}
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
                      <S.BreakdownItem><S.BreakdownText>Youth: {totals.youth}</S.BreakdownText></S.BreakdownItem>
                      <S.BreakdownItem><S.BreakdownText>Adult: {totals.adult}</S.BreakdownText></S.BreakdownItem>
                      <S.BreakdownItem><S.BreakdownText>Children: {totals.children}</S.BreakdownText></S.BreakdownItem>
                    </S.BreakdownList>
                  </S.StatsDivider>
                </S.SessionCard>
              )
            })}
          </S.SessionList>
        </S.ContentSection>

        {/* ── Export Modal ──────────────────────────────────────────── */}
        {showExportModal && (
          <S.ModalOverlay onClick={() => setShowExportModal(false)}>
            <S.ModalCard onClick={(e) => e.stopPropagation()}>

              <S.ModalHeader>
                <S.ModalTitle>
                  <Icon icon="mdi:file-pdf-box" width={22} color="#F9A825" />
                  Export PDF Report
                </S.ModalTitle>
                <S.ModalCloseBtn onClick={() => setShowExportModal(false)}>
                  <Icon icon="mdi:close" width={20} />
                </S.ModalCloseBtn>
              </S.ModalHeader>

              <S.ModalBody>
                <S.ModalLabel>Date Range <S.ModalHint>(leave blank to export all)</S.ModalHint></S.ModalLabel>

                <S.DateRow>
                  <S.DateField>
                    <S.DateLabel>From</S.DateLabel>
                    <S.DateInput
                      type="date"
                      value={dateFrom}
                      max={dateTo || undefined}
                      onChange={(e) => setDateFrom(e.target.value)}
                    />
                  </S.DateField>
                  <S.DateSeparator>
                    <Icon icon="mdi:arrow-right" width={16} />
                  </S.DateSeparator>
                  <S.DateField>
                    <S.DateLabel>To</S.DateLabel>
                    <S.DateInput
                      type="date"
                      value={dateTo}
                      min={dateFrom || undefined}
                      onChange={(e) => setDateTo(e.target.value)}
                    />
                  </S.DateField>
                </S.DateRow>

                <S.PreviewNote>
                  <Icon icon="mdi:information-outline" width={14} color="#F9A825" />
                  {filteredSessions.length} session{filteredSessions.length !== 1 ? 's' : ''} will be included in the export.
                </S.PreviewNote>
              </S.ModalBody>

              <S.ModalFooter>
                <S.CancelBtn onClick={() => setShowExportModal(false)}>Cancel</S.CancelBtn>
                <S.ConfirmExportBtn onClick={handleExportPDF}>
                  <Icon icon="mdi:download" width={16} />
                  Export
                </S.ConfirmExportBtn>
              </S.ModalFooter>

            </S.ModalCard>
          </S.ModalOverlay>
        )}

      </S.PageWrapper>
    </Layout>
  )
}

export default HistoryPage