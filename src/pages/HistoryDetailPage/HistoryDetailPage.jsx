// src/pages/HistoryDetailPage.jsx
import { useState, useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { Icon } from '@iconify/react'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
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

  const handleExportPDF = () => {
    const doc = new jsPDF()
    const dateStr = session?.date ? formatDate(session.date) : 'Unknown Date'

    // ── Header ──────────────────────────────────────────────
    doc.setFillColor(30, 30, 30)
    doc.rect(0, 0, 210, 28, 'F')

    doc.setTextColor(249, 168, 37)
    doc.setFontSize(16)
    doc.setFont('helvetica', 'bold')
    doc.text('Attendance Report', 14, 12)

    doc.setTextColor(200, 200, 200)
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    doc.text(`Date: ${dateStr}`, 14, 21)

    // ── Summary counts ───────────────────────────────────────
    const youth = presentRecords.filter(r => r.members?.category === 'Youth').length
    const adult = presentRecords.filter(r => r.members?.category === 'Adult').length
    const children = presentRecords.filter(r => r.members?.category === 'Children').length
    const total = presentRecords.length

    doc.setTextColor(50, 50, 50)
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text('Summary', 14, 38)

    autoTable(doc, {
      startY: 42,
      head: [['Category', 'Count']],
      body: [
        ['Youth', youth],
        ['Adult', adult],
        ['Children', children],
        ['Total', total],
      ],
      theme: 'grid',
      headStyles: { fillColor: [249, 168, 37], textColor: 20, fontStyle: 'bold' },
      bodyStyles: { fontSize: 10 },
      columnStyles: { 1: { halign: 'center' } },
      margin: { left: 14, right: 14 },
    })

    // ── Member table grouped by family ───────────────────────
    let currentY = doc.lastAutoTable.finalY + 12

    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.setTextColor(50, 50, 50)
    doc.text('Member Details', 14, currentY)
    currentY += 4

    Object.entries(groupedMembers).forEach(([familyName, members]) => {
      autoTable(doc, {
        startY: currentY,
        head: [[{ content: `Family: ${familyName}`, colSpan: 2, styles: { halign: 'left' } }]],
        body: members.map(m => [m.name, m.category]),
        theme: 'striped',
        headStyles: { fillColor: [55, 55, 55], textColor: 249, fontStyle: 'bold' },
        bodyStyles: { fontSize: 10 },
        columnStyles: { 1: { halign: 'center', cellWidth: 40 } },
        margin: { left: 14, right: 14 },
      })
      currentY = doc.lastAutoTable.finalY + 6
    })

    // ── Footer ───────────────────────────────────────────────
    const pageCount = doc.internal.getNumberOfPages()
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i)
      doc.setFontSize(8)
      doc.setTextColor(150)
      doc.text(
        `Page ${i} of ${pageCount}  •  Generated ${new Date().toLocaleString()}`,
        105,
        doc.internal.pageSize.height - 8,
        { align: 'center' }
      )
    }

    doc.save(`attendance-${session?.date ?? 'report'}.pdf`)
  }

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

          {/* ── Export Button ── */}
          {session && !isLoading && (
            <S.ExportButton onClick={handleExportPDF} title="Export as PDF">
              <Icon icon="mdi:file-pdf-box" width={18} />
              Export PDF
            </S.ExportButton>
          )}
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