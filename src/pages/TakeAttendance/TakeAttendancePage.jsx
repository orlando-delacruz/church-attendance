// src/pages/TakeAttendancePage/TakeAttendancePage.jsx
import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '@iconify/react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import Swal from 'sweetalert2'
import Layout from '../../components/layout'
import { getMembers, getOrCreateSession, getTodaySession, saveAttendance } from '../../services/attendanceService'
import * as S from './TakeAttendancePage.styled'

const FILTERS = ['All', 'Youth', 'Adult', 'Children']

function TakeAttendancePage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])

  // Track whether the current presentIds were loaded from an existing session
  const [isUpdate, setIsUpdate] = useState(false)
  const [presentIds, setPresentIds] = useState([])
  // Track which date we last loaded from, to avoid re-applying stale query data
  const [loadedDate, setLoadedDate] = useState(null)

  const todayFormatted = new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric',
  })

  const { data: members = [], isLoading: membersLoading } = useQuery({
    queryKey: ['members'],
    queryFn: getMembers,
  })

  const { data: todaySession, isLoading: sessionLoading } = useQuery({
    queryKey: ['today-session', selectedDate],
    queryFn: () => getTodaySession(selectedDate),
    // Always refetch when date changes — don't use stale cache
    staleTime: 0,
  })

  // useEffect is the reliable way to react to query data in React Query v4/v5
  // Runs whenever todaySession or selectedDate changes
  useEffect(() => {
    // Only apply if this result matches the currently selected date (avoid stale updates)
    if (loadedDate === selectedDate) return

    if (todaySession === undefined) return // still loading

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoadedDate(selectedDate)

    if (todaySession) {
      // Existing session found — load its present member IDs and mark as update
      const existingIds = todaySession.attendance_records
        ?.filter((r) => r.present)
        .map((r) => r.member_id) || []
      setPresentIds(existingIds)
      setIsUpdate(true)
    } else {
      // No session for this date — start fresh
      setPresentIds([])
      setIsUpdate(false)
    }
  }, [todaySession, selectedDate, loadedDate])

  const handleDateChange = (newDate) => {
    setSelectedDate(newDate)
    // Reset immediately so UI doesn't flash old state while new query loads
    setPresentIds([])
    setIsUpdate(false)
    setLoadedDate(null)
    // Invalidate so React Query refetches for the new date
    queryClient.invalidateQueries(['today-session', newDate])
  }

  const toggleMember = (memberId) => {
    setPresentIds((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId]
    )
  }

  const toggleFamily = (familyMembers) => {
    const familyIds = familyMembers.map((m) => m.id)
    setPresentIds((prev) => {
      const allPresent = familyIds.every((id) => prev.includes(id))
      return allPresent
        ? prev.filter((id) => !familyIds.includes(id))
        : [...new Set([...prev, ...familyIds])]
    })
  }

  const isFamilyAllPresent = (familyMembers) =>
    familyMembers.every((m) => presentIds.includes(m.id))

  const isFamilyPartial = (familyMembers) => {
    const some = familyMembers.some((m) => presentIds.includes(m.id))
    const notAll = !familyMembers.every((m) => presentIds.includes(m.id))
    return some && notAll
  }

  const groupedMembers = useMemo(() => {
    const filtered = members.filter((m) => {
      const matchSearch = m.name.toLowerCase().includes(search.toLowerCase())
      const matchFilter = filter === 'All' || m.category === filter
      return matchSearch && matchFilter
    })
    return filtered.reduce((groups, member) => {
      const familyName = member.families?.family_name || 'Others'
      if (!groups[familyName]) groups[familyName] = []
      groups[familyName].push(member)
      return groups
    }, {})
  }, [members, search, filter])

  const totals = useMemo(() => {
    const presentMembers = members.filter((m) => presentIds.includes(m.id))
    return {
      total: presentMembers.length,
      youth: presentMembers.filter((m) => m.category === 'Youth').length,
      adult: presentMembers.filter((m) => m.category === 'Adult').length,
      children: presentMembers.filter((m) => m.category === 'Children').length,
    }
  }, [presentIds, members])

  const { mutate: submitAttendance, isLoading: isSaving } = useMutation({
    mutationFn: async () => {
      const session = await getOrCreateSession(selectedDate)
      await saveAttendance(session.id, presentIds)
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['recent-sessions'])
      queryClient.invalidateQueries(['today-session'])
      Swal.fire({
        icon: 'success',
        title: isUpdate ? 'Attendance Updated!' : 'Attendance Saved!',
        showConfirmButton: false,
        timer: 1500,
        timerProgressBar: true,
      }).then(() => navigate('/dashboard'))
    },
    onError: (error) => {
      Swal.fire({
        icon: 'error',
        title: 'Error!',
        text: error.message,
        confirmButtonColor: '#F9A825',
      })
    },
  })

  const isLoading = membersLoading || sessionLoading

  return (
    <Layout>
      {/* ── Back ── */}
      <S.BackButton onClick={() => navigate(-1)}>
        <span className="icon-bg">
          <Icon icon="mdi:chevron-left" width={14} height={14} color="#ffffff" />
        </span>
        Back
      </S.BackButton>

      {/* ── Date header ── */}
      <S.DateHeader>
        <S.PageDate>
          <Icon icon="tabler:checklist" width={24} height={24} color="#F9A825" />
          {todayFormatted}
        </S.PageDate>
        <S.PageSubtitle>
          {isUpdate ? 'Update attendance' : 'Take attendance'}
        </S.PageSubtitle>
      </S.DateHeader>

      {/* ── Attendance section ── */}
      <S.AttendanceSection>
        <S.SectionHeader>
          <Icon icon="clarity:note-line" width={20} height={20} color="#F9A825" />
          <S.SectionTitle>{isUpdate ? 'Update Attendance' : 'New Attendance'}</S.SectionTitle>
        </S.SectionHeader>

        <S.DateRow>
          <S.DateLabel htmlFor="date-picker">Select Date:</S.DateLabel>
          <S.DateInput
            id="date-picker"
            type="date"
            value={selectedDate}
            max={new Date().toISOString().split('T')[0]}
            onChange={(e) => handleDateChange(e.target.value)}
          />
        </S.DateRow>
      </S.AttendanceSection>

      {/* ── Search ── */}
      <S.SearchRow>
        <S.SearchWrapper>
          <S.SearchInput
            placeholder="Search member..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <S.SearchIconButton>
            <Icon icon="mdi:magnify" width={20} height={20} color="#ffffff" />
          </S.SearchIconButton>
        </S.SearchWrapper>
      </S.SearchRow>

      {/* ── Filter pills ── */}
      <S.FilterRow>
        {FILTERS.map((f) => (
          <S.FilterButton key={f} $active={filter === f} onClick={() => setFilter(f)}>
            {f}
          </S.FilterButton>
        ))}
      </S.FilterRow>

      {/* ── Member list ── */}
      {isLoading && <S.LoadingText>Loading members...</S.LoadingText>}

      <S.MemberList>
        {Object.entries(groupedMembers).map(([familyName, familyMembers]) => {
          const allPresent = isFamilyAllPresent(familyMembers)
          const partial = isFamilyPartial(familyMembers)
          return (
            <S.FamilyGroup key={familyName}>
              <S.FamilyHeader onClick={() => toggleFamily(familyMembers)}>
                <S.FamilyName>{familyName}</S.FamilyName>
                <S.FamilyCheckbox $allPresent={allPresent} $partial={partial}>
                  {allPresent
                    ? <Icon icon="mdi:check" width={12} color="#fff" />
                    : partial ? '−' : ''}
                </S.FamilyCheckbox>
              </S.FamilyHeader>

              <S.MemberRows>
                {familyMembers.map((member) => {
                  const present = presentIds.includes(member.id)
                  return (
                    <S.MemberItem key={member.id} onClick={() => toggleMember(member.id)}>
                      <S.MemberCheckbox $present={present}>
                        {present && <Icon icon="mdi:check" width={12} color="#fff" />}
                      </S.MemberCheckbox>
                      <S.MemberName>{member.name}</S.MemberName>
                      <S.MemberCategory>({member.category})</S.MemberCategory>
                    </S.MemberItem>
                  )
                })}
              </S.MemberRows>
            </S.FamilyGroup>
          )
        })}
      </S.MemberList>

      {/* ── Sticky summary + submit ── */}
      <S.SummaryBar>
        <S.SummaryStats>
          <S.SummaryLine>
            <span className="label">Total: </span>
            <span className="value">{totals.total}</span>
          </S.SummaryLine>
          <hr />
          <S.SummaryLine>
            <span className="label">Youth: </span>
            <span className="value">{totals.youth}</span>
            {'  '}
            <span className="label">Adult: </span>
            <span className="value">{totals.adult}</span>
            {'  '}
            <span className="label">Children: </span>
            <span className="value">{totals.children}</span>
          </S.SummaryLine>
        </S.SummaryStats>

        <S.SubmitButton onClick={() => submitAttendance()} disabled={isSaving}>
          {isSaving ? 'Saving...' : isUpdate ? 'Update' : 'Submit'}
        </S.SubmitButton>
      </S.SummaryBar>
    </Layout>
  )
}

export default TakeAttendancePage