// src/pages/TakeAttendancePage/TakeAttendancePage.jsx
import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '@iconify/react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import Swal from 'sweetalert2'
import Layout from '../../components/Layout'
import { getMembers, getOrCreateSession, getTodaySession, saveAttendance } from '../../services/attendanceService'
import * as S from './TakeAttendancePage.styled'

const FILTERS = ['All', 'Youth', 'Adult', 'Children']

function TakeAttendancePage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  // Single state object — avoids cascading setState calls
  const [attendance, setAttendance] = useState({ presentIds: [], isUpdate: false, loadedDate: null })

  const todayFormatted = new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric',
  })

  const { data: members = [], isLoading } = useQuery({
    queryKey: ['members'],
    queryFn: getMembers,
  })

  // eslint-disable-next-line no-unused-vars
  const { data: todaySession } = useQuery({
    queryKey: ['today-session', selectedDate],
    queryFn: () => getTodaySession(selectedDate),
    // onSuccess replaces the useEffect — runs outside of render, no cascading issue
    onSuccess: (session) => {
      setAttendance({
        isUpdate: !!session,
        loadedDate: selectedDate,
        presentIds: session
          ? (session.attendance_records?.filter((r) => r.present).map((r) => r.member_id) || [])
          : [],
      })
    },
  })

  // When date changes and there's no session yet, reset immediately in the handler
  const handleDateChange = (newDate) => {
    setSelectedDate(newDate)
    setAttendance({ presentIds: [], isUpdate: false, loadedDate: newDate })
  }

  const { presentIds, isUpdate } = attendance

  const toggleMember = (memberId) => {
    setAttendance((prev) => ({
      ...prev,
      presentIds: prev.presentIds.includes(memberId)
        ? prev.presentIds.filter((id) => id !== memberId)
        : [...prev.presentIds, memberId],
    }))
  }

  const toggleFamily = (familyMembers) => {
    const familyIds = familyMembers.map((m) => m.id)
    setAttendance((prev) => {
      const allPresent = familyIds.every((id) => prev.presentIds.includes(id))
      return {
        ...prev,
        presentIds: allPresent
          ? prev.presentIds.filter((id) => !familyIds.includes(id))
          : [...new Set([...prev.presentIds, ...familyIds])],
      }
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

  return (
    <Layout>
      {/* ── Back ── */}
      <S.BackButton onClick={() => navigate('/dashboard')}>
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