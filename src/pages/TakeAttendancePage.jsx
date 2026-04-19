// src/pages/TakeAttendancePage.jsx
import { useState, useMemo, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import styled from 'styled-components'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import Layout from '../components/Layout'
import { getMembers, getOrCreateSession, getTodaySession, saveAttendance } from '../services/attendanceService'

function TakeAttendancePage() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [presentIds, setPresentIds] = useState([])
  const [isUpdate, setIsUpdate] = useState(false)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])

  const todayFormatted = new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'long', day: 'numeric', year: 'numeric'
  })

  // Kunin lahat ng members
  const { data: members = [], isLoading } = useQuery({
    queryKey: ['members'],
    queryFn: getMembers,
  })

  // Kunin existing session para sa selectedDate
  const { data: todaySession } = useQuery({
    queryKey: ['today-session', selectedDate],
    queryFn: () => getTodaySession(selectedDate),
  })

  // I-reset presentIds kapag binago ang date
  useEffect(() => {
    setPresentIds([])
    setIsUpdate(false)
  }, [selectedDate])

  // Pre-load existing attendance kapag may session na
  useEffect(() => {
    if (todaySession) {
      setIsUpdate(true)
      const existingPresentIds = todaySession.attendance_records
        ?.filter(r => r.present)
        .map(r => r.member_id) || []
      setPresentIds(existingPresentIds)
    }
  }, [todaySession])

  // I-group ang members by family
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

  // Toggle individual member
  const toggleMember = (memberId) => {
    setPresentIds((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId]
    )
  }

  // Toggle entire family
  const toggleFamily = (familyMembers) => {
    const familyIds = familyMembers.map(m => m.id)
    const allPresent = familyIds.every(id => presentIds.includes(id))

    if (allPresent) {
      setPresentIds(prev => prev.filter(id => !familyIds.includes(id)))
    } else {
      setPresentIds(prev => [...new Set([...prev, ...familyIds])])
    }
  }

  // Check kung lahat ng family members ay present
  const isFamilyAllPresent = (familyMembers) => {
    return familyMembers.every(m => presentIds.includes(m.id))
  }

  // Check kung may kahit isa sa family na present (partial)
  const isFamilyPartial = (familyMembers) => {
    const somePresent = familyMembers.some(m => presentIds.includes(m.id))
    const notAll = !familyMembers.every(m => presentIds.includes(m.id))
    return somePresent && notAll
  }

  // Compute totals
  const totals = useMemo(() => {
    const presentMembers = members.filter((m) => presentIds.includes(m.id))
    return {
      total: presentMembers.length,
      youth: presentMembers.filter((m) => m.category === 'Youth').length,
      adult: presentMembers.filter((m) => m.category === 'Adult').length,
      children: presentMembers.filter((m) => m.category === 'Children').length,
    }
  }, [presentIds, members])

  // Save attendance
  const { mutate: submitAttendance, isLoading: isSaving } = useMutation({
    mutationFn: async () => {
      const session = await getOrCreateSession(selectedDate)
      await saveAttendance(session.id, presentIds)
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['recent-sessions'])
      queryClient.invalidateQueries(['today-session'])
      navigate('/dashboard')
    },
    onError: (error) => {
      alert('Error saving attendance: ' + error.message)
    }
  })

  return (
    <Layout>
      <BackButton onClick={() => navigate('/dashboard')}>← Back</BackButton>
      <PageDate>{todayFormatted}</PageDate>
      <PageTitle>{isUpdate ? 'Update Attendance' : 'Take Attendance'}</PageTitle>

      <DateRow>
        <DateLabel>Date:</DateLabel>
        <DateInput
          type="date"
          value={selectedDate}
          max={new Date().toISOString().split('T')[0]}
          onChange={(e) => setSelectedDate(e.target.value)}
        />
      </DateRow>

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

      {isLoading && <LoadingText>Loading members...</LoadingText>}

      <MemberList>
        {Object.entries(groupedMembers).map(([familyName, familyMembers]) => (
          <FamilyGroup key={familyName}>

            {/* Family Header with Checkbox */}
            <FamilyHeader onClick={() => toggleFamily(familyMembers)}>
              <FamilyName>{familyName}</FamilyName>
              <FamilyCheckbox
                allPresent={isFamilyAllPresent(familyMembers)}
                partial={isFamilyPartial(familyMembers)}
              >
                {isFamilyAllPresent(familyMembers) ? '✓' : isFamilyPartial(familyMembers) ? '−' : ''}
              </FamilyCheckbox>
            </FamilyHeader>

            {familyMembers.map((member) => (
              <MemberItem
                key={member.id}
                present={presentIds.includes(member.id)}
                onClick={() => toggleMember(member.id)}
              >
                <MemberInfo>
                  <MemberName>{member.name}</MemberName>
                  <MemberCategory>({member.category})</MemberCategory>
                </MemberInfo>
                <Checkbox present={presentIds.includes(member.id)}>
                  {presentIds.includes(member.id) ? '✓' : ''}
                </Checkbox>
              </MemberItem>
            ))}
          </FamilyGroup>
        ))}
      </MemberList>

      <SummaryBar>
        <SummaryText>Total: {totals.total}</SummaryText>
        <SummaryText>Youth: {totals.youth}</SummaryText>
        <SummaryText>Adult: {totals.adult}</SummaryText>
        <SummaryText>Children: {totals.children}</SummaryText>
      </SummaryBar>

      <SubmitButton onClick={() => submitAttendance()} disabled={isSaving}>
        {isSaving ? 'Saving...' : isUpdate ? 'Update' : 'Submit'}
      </SubmitButton>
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

const PageDate = styled.p`
  font-size: 13px;
  color: #6b7280;
  margin-bottom: 4px;
`

const PageTitle = styled.h2`
  font-size: 20px;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 16px;
`

const DateRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
`

const DateLabel = styled.p`
  font-size: 14px;
  color: #6b7280;
  white-space: nowrap;
`

const DateInput = styled.input`
  padding: 8px 12px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  color: #1a1a2e;

  &:focus {
    border-color: #4f46e5;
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
  margin-bottom: 100px;
`

const FamilyGroup = styled.div``

const FamilyHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  padding: 8px 12px;
  background: #f3f4f6;
  border-radius: 8px;
  cursor: pointer;
`

const FamilyName = styled.p`
  font-size: 13px;
  font-weight: 600;
  color: #374151;
  text-transform: uppercase;
  letter-spacing: 0.05em;
`

const FamilyCheckbox = styled.div`
  width: 24px;
  height: 24px;
  border-radius: 6px;
  border: 2px solid ${p => p.allPresent ? '#4f46e5' : p.partial ? '#4f46e5' : '#d1d5db'};
  background: ${p => p.allPresent ? '#4f46e5' : p.partial ? '#ede9fe' : 'white'};
  color: ${p => p.allPresent ? 'white' : '#4f46e5'};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
`

const MemberItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: ${p => p.present ? '#ede9fe' : 'white'};
  border: 1px solid ${p => p.present ? '#4f46e5' : '#e5e7eb'};
  border-radius: 10px;
  padding: 12px 16px;
  margin-bottom: 8px;
  cursor: pointer;
  transition: all 0.15s;
`

const MemberInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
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

const Checkbox = styled.div`
  width: 24px;
  height: 24px;
  border-radius: 6px;
  border: 2px solid ${p => p.present ? '#4f46e5' : '#d1d5db'};
  background: ${p => p.present ? '#4f46e5' : 'white'};
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 700;
`

const SummaryBar = styled.div`
  position: fixed;
  bottom: 60px;
  left: 0;
  right: 0;
  background: white;
  border-top: 1px solid #e5e7eb;
  padding: 12px 24px;
  display: flex;
  justify-content: space-around;
`

const SummaryText = styled.p`
  font-size: 13px;
  font-weight: 600;
  color: #1a1a2e;
`

const SubmitButton = styled.button`
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 16px;
  background: #4f46e5;
  color: white;
  border: none;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;

  &:disabled {
    background: #9ca3af;
  }
`

const LoadingText = styled.p`
  color: #6b7280;
  text-align: center;
  padding: 20px;
`

export default TakeAttendancePage