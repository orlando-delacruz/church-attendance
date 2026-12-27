import { useQuery } from '@tanstack/react-query'
import DatePicker from 'react-datepicker'
import 'react-datepicker/dist/react-datepicker.css'
import BottomSheet from '../../components/ui/BottomSheet'
import { getAllSessions } from '../../services/historyService'
import { Calendar, Legend } from './TakeAttendancePage.styled'

function CalendarSheet({ selected, onPick, onClose }) {
    // Only used to mark the dates that are already saved; the calendar works without it.
    const { data: sessions = [] } = useQuery({ queryKey: ['all-sessions'], queryFn: getAllSessions })
    const savedDates = sessions.map((s) => new Date(`${s.date}T00:00:00`))

    return (
        <BottomSheet title="Pick a date" onClose={onClose}>
            <Calendar>
                <DatePicker
                    inline
                    selected={selected}
                    onChange={onPick}
                    maxDate={new Date()}
                    highlightDates={savedDates}
                />
            </Calendar>
            <Legend>Already saved. Tap to change it.</Legend>
        </BottomSheet>
    )
}

export default CalendarSheet
