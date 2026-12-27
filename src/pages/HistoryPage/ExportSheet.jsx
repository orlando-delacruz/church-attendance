import { useState } from 'react'
import BottomSheet from '../../components/ui/BottomSheet'
import Button from '../../components/ui/Button'
import { showError } from '../../lib/dialogs'
import * as S from './HistoryPage.styled'

function ExportSheet({ sessions, onClose }) {
    const [from, setFrom] = useState('')
    const [to, setTo] = useState('')
    const chosen = sessions.filter((s) => (!from || s.date >= from) && (!to || s.date <= to))

    const save = async () => {
        try {
            const { exportHistory } = await import('../../lib/pdf')
            exportHistory(chosen, from, to)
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
