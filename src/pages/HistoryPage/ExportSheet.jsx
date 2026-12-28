import { useState } from 'react'
import { useCategories } from '../../lib/useCategories'
import BottomSheet from '../../components/ui/BottomSheet'
import Button from '../../components/ui/Button'
import SelectField from '../../components/ui/SelectField'
import { showError } from '../../lib/dialogs'
import { groupTallies, NO_GROUP } from '../../lib/format'
import * as S from './HistoryPage.styled'

function ExportSheet({ sessions, onClose }) {
    const { list: categories } = useCategories()
    const [from, setFrom] = useState('')
    const [to, setTo] = useState('')
    const [group, setGroup] = useState('')
    const names = groupTallies(sessions.flatMap((s) => s.attendance_records)).map((t) => t.name)
    // For one group, each date keeps only that group's people.
    const chosen = sessions
        .filter((s) => (!from || s.date >= from) && (!to || s.date <= to))
        .map((s) => (group
            ? { ...s, attendance_records: s.attendance_records.filter((r) => r.members && (r.members.group ?? NO_GROUP) === group) }
            : s))

    const save = async () => {
        try {
            const { exportHistory } = await import('../../lib/pdf')
            exportHistory(chosen, categories, from, to, group)
            onClose()
        } catch (error) {
            showError(error)
        }
    }

    return (
        <BottomSheet title="Export PDF" onClose={onClose}>
            <S.Range>
                <label>
                    From
                    <input type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} />
                </label>
                <label>
                    To
                    <input type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} />
                </label>
            </S.Range>
            {names.length > 0 && (
                <SelectField label="Group" icon="folder" value={group} onChange={(e) => setGroup(e.target.value)}>
                    <option value="">All groups</option>
                    {names.map((name) => (
                        <option key={name} value={name}>{name}</option>
                    ))}
                </SelectField>
            )}
            <S.Hint>
                Leave both empty for all dates. {chosen.length} {chosen.length === 1 ? 'date' : 'dates'} will be included.
            </S.Hint>
            <Button icon="download" block disabled={chosen.length === 0} onClick={save}>
                Save PDF
            </Button>
        </BottomSheet>
    )
}

export default ExportSheet
