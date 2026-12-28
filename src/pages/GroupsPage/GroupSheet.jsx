import { useState } from 'react'
import BottomSheet from '../../components/ui/BottomSheet'
import Button from '../../components/ui/Button'
import { GroupBanner } from '../../components/ui/GroupPhoto'
import Icon from '../../components/ui/Icon'
import TextField from '../../components/ui/TextField'
import { showError } from '../../lib/dialogs'
import { shrinkPhoto } from '../../lib/photo'
import * as S from './GroupsPage.styled'

// Add a group, or edit one when `group` is given.
function GroupSheet({ group, busy, onSave, onDelete, onClose }) {
    const [name, setName] = useState(group?.name ?? '')
    // undefined: unchanged. null: removed. Otherwise the new picture.
    const [photo, setPhoto] = useState(undefined)
    const [reading, setReading] = useState(false)
    const shown = photo === undefined ? group?.photo : photo
    const ready = name.trim() && !busy && !reading

    const choose = async (e) => {
        const [file] = e.target.files
        // So the same file can be chosen again.
        e.target.value = ''
        if (!file) return
        setReading(true)
        try {
            setPhoto(await shrinkPhoto(file))
        } catch (error) {
            showError(error)
        }
        setReading(false)
    }

    return (
        <BottomSheet title={group ? 'Edit group' : 'Add a group'} onClose={onClose}>
            <form
                onSubmit={(e) => {
                    e.preventDefault()
                    if (ready) onSave({ name, photo })
                }}
                style={{ display: 'contents' }}
            >
                <TextField label="Group name" icon="folder" placeholder="Example: Emerald" value={name} onChange={(e) => setName(e.target.value)} />
                <S.Photo>
                    <b>Group photo</b>
                    {shown && <GroupBanner photo={shown} name={name.trim() || 'New'} />}
                    <div>
                        <label>
                            <Icon name="camera" />
                            {reading ? 'Reading…' : shown ? 'Change photo' : 'Add photo'}
                            <input type="file" accept="image/*" onChange={choose} />
                        </label>
                        {shown && (
                            <Button variant="dangerText" onClick={() => setPhoto(group?.photo ? null : undefined)}>
                                Remove photo
                            </Button>
                        )}
                    </div>
                </S.Photo>
                <Button type="submit" icon="check" block disabled={!ready}>Save</Button>
                {group && (
                    <Button variant="dangerText" icon="trash" block onClick={onDelete}>Delete this group</Button>
                )}
            </form>
        </BottomSheet>
    )
}

export default GroupSheet
