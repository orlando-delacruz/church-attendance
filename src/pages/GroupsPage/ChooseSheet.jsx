import { useState } from 'react'
import BottomSheet from '../../components/ui/BottomSheet'
import Button from '../../components/ui/Button'
import SearchField from '../../components/ui/SearchField'
import TickRow from '../../components/ui/TickRow'
import * as S from './GroupsPage.styled'

// Tick many people at once to put them in this group.
function ChooseSheet({ group, groups, people, busy, onSave, onClose }) {
    const [search, setSearch] = useState('')
    const [ids, setIds] = useState(() => group.members.map((m) => m.id))
    const query = search.trim().toLowerCase()
    const shown = people.filter((p) => p.name.toLowerCase().includes(query))

    const toggle = (id) => setIds((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]))
    const note = (person) => {
        if (person.group_id === group.id) return undefined
        const other = groups.find((g) => g.id === person.group_id)
        return other ? `now in ${other.name}` : 'no group'
    }

    return (
        <BottomSheet title="Choose people" onClose={onClose}>
            <SearchField label="Search a name" value={search} onChange={setSearch} />
            {shown.length === 0 ? (
                <S.Note>No one found.</S.Note>
            ) : (
                <S.List>
                    {shown.map((p) => (
                        <TickRow key={p.id} person={p} note={note(p)} on={ids.includes(p.id)} onChange={() => toggle(p.id)} />
                    ))}
                </S.List>
            )}
            <Button icon="check" block disabled={busy} onClick={() => onSave(ids)}>
                Save ({ids.length} {ids.length === 1 ? 'person' : 'people'})
            </Button>
        </BottomSheet>
    )
}

export default ChooseSheet
