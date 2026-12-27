import { useState } from 'react'
import BottomSheet from '../../components/ui/BottomSheet'
import Button from '../../components/ui/Button'
import GroupChips from '../../components/ui/GroupChips'
import SelectField from '../../components/ui/SelectField'
import TextField from '../../components/ui/TextField'

// Add a person, or edit one when `member` is given.
function PersonSheet({ member, families, busy, onSave, onDelete, onClose }) {
    const [name, setName] = useState(member?.name ?? '')
    const [familyId, setFamilyId] = useState(member?.family_id ?? '')
    const [category, setCategory] = useState(member?.category ?? 'Adult')
    const ready = name.trim() && familyId !== '' && !busy

    return (
        <BottomSheet title={member ? 'Edit person' : 'Add a person'} onClose={onClose}>
            <form
                onSubmit={(e) => {
                    e.preventDefault()
                    // The select gives text; keep the family's own id type.
                    const family = families.find((f) => String(f.id) === String(familyId))
                    if (ready && family) onSave({ name, category, familyId: family.id })
                }}
                style={{ display: 'contents' }}
            >
                <TextField label="Name" icon="user" placeholder="Full name" value={name} onChange={(e) => setName(e.target.value)} />
                <SelectField label="Family" icon="house" value={familyId} onChange={(e) => setFamilyId(e.target.value)}>
                    <option value="">Choose a family</option>
                    {families.map((f) => (
                        <option key={f.id} value={f.id}>{f.family_name}</option>
                    ))}
                </SelectField>
                <GroupChips filter={false} value={category} onChange={setCategory} />
                <Button type="submit" icon="check" block disabled={!ready}>Save</Button>
                {member && (
                    <Button variant="dangerText" icon="trash" block onClick={onDelete}>Delete this person</Button>
                )}
            </form>
        </BottomSheet>
    )
}

export default PersonSheet
