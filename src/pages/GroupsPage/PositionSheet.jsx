import { useState } from 'react'
import BottomSheet from '../../components/ui/BottomSheet'
import Button from '../../components/ui/Button'
import TextField from '../../components/ui/TextField'
import TickRow from '../../components/ui/TickRow'
import * as S from './GroupsPage.styled'

// Add a position to a group, or edit one, and tick who holds it.
function PositionSheet({ position, members, busy, onSave, onDelete, onClose }) {
    const [name, setName] = useState(position?.name ?? '')
    const [ids, setIds] = useState(position?.member_ids ?? [])
    const ready = name.trim() && !busy

    const toggle = (id) => setIds((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]))

    return (
        <BottomSheet title={position ? 'Edit position' : 'Add a position'} onClose={onClose}>
            <form
                onSubmit={(e) => {
                    e.preventDefault()
                    if (ready) onSave({ name, memberIds: ids })
                }}
                style={{ display: 'contents' }}
            >
                <TextField label="Position name" icon="badge" placeholder="Example: Secretary" value={name} onChange={(e) => setName(e.target.value)} />
                <b>Who holds it?</b>
                {members.length === 0 ? (
                    <S.Note>Choose the people of this group first. You can save the position now.</S.Note>
                ) : (
                    <S.List>
                        {members.map((m) => (
                            <TickRow key={m.id} person={m} on={ids.includes(m.id)} onChange={() => toggle(m.id)} />
                        ))}
                    </S.List>
                )}
                <Button type="submit" icon="check" block disabled={!ready}>Save</Button>
                {position && (
                    <Button variant="dangerText" icon="trash" block onClick={onDelete}>Delete this position</Button>
                )}
            </form>
        </BottomSheet>
    )
}

export default PositionSheet
