import { useState } from 'react'
import { useCategories } from '../../lib/useCategories'
import BottomSheet from '../../components/ui/BottomSheet'
import Button from '../../components/ui/Button'
import CategoryChips from '../../components/ui/CategoryChips'
import SelectField from '../../components/ui/SelectField'
import TextField from '../../components/ui/TextField'

// Add a person, or edit one when `member` is given.
function PersonSheet({ member, families, groups, busy, onSave, onDelete, onClose }) {
    const { list: categories } = useCategories()
    const [name, setName] = useState(member?.name ?? '')
    const [familyId, setFamilyId] = useState(member?.family_id ?? '')
    const [category, setCategory] = useState(member?.category ?? categories[0].id)
    const [groupId, setGroupId] = useState(member?.group_id ?? '')
    const ready = name.trim() && familyId !== '' && !busy

    return (
        <BottomSheet title={member ? 'Edit person' : 'Add a person'} onClose={onClose}>
            <form
                onSubmit={(e) => {
                    e.preventDefault()
                    // The select gives text; keep the family's own id type.
                    const family = families.find((f) => String(f.id) === String(familyId))
                    if (ready && family) onSave({ name, category, familyId: family.id, groupId: groupId || null })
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
                {groups.length > 0 && (
                    <SelectField label="Group" icon="folder" value={groupId} onChange={(e) => setGroupId(e.target.value)}>
                        <option value="">No group</option>
                        {groups.map((g) => (
                            <option key={g.id} value={g.id}>{g.name}</option>
                        ))}
                    </SelectField>
                )}
                <CategoryChips filter={false} value={category} onChange={setCategory} />
                <Button type="submit" icon="check" block disabled={!ready}>Save</Button>
                {member && (
                    <Button variant="dangerText" icon="trash" block onClick={onDelete}>Delete this person</Button>
                )}
            </form>
        </BottomSheet>
    )
}

export default PersonSheet
