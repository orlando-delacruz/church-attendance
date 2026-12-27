import { useState } from 'react'
import BottomSheet from '../../components/ui/BottomSheet'
import Button from '../../components/ui/Button'
import TextField from '../../components/ui/TextField'

// Add a family, or rename one when `family` is given.
function FamilySheet({ family, busy, onSave, onDelete, onClose }) {
    const [name, setName] = useState(family?.family_name ?? '')
    const ready = name.trim() && !busy

    return (
        <BottomSheet title={family ? 'Edit family' : 'Add a family'} onClose={onClose}>
            <form
                onSubmit={(e) => {
                    e.preventDefault()
                    if (ready) onSave(name)
                }}
                style={{ display: 'contents' }}
            >
                <TextField label="Family name" icon="house" placeholder="Example: Santos" value={name} onChange={(e) => setName(e.target.value)} />
                <Button type="submit" icon="check" block disabled={!ready}>Save</Button>
                {family && (
                    <Button variant="dangerText" icon="trash" block onClick={onDelete}>Delete this family</Button>
                )}
            </form>
        </BottomSheet>
    )
}

export default FamilySheet
