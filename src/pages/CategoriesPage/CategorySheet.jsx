import { useState } from 'react'
import BottomSheet from '../../components/ui/BottomSheet'
import Button from '../../components/ui/Button'
import Icon from '../../components/ui/Icon'
import TextField from '../../components/ui/TextField'
import { COLORS, ICONS } from '../../lib/categories'
import * as S from './CategoriesPage.styled'

const many = (name) => (name.trim() ? `${name.trim()}s` : '')

// Add a category, or edit one when `category` is given.
function CategorySheet({ category, busy, onSave, onDelete, onClose }) {
    const [name, setName] = useState(category?.name ?? '')
    // null until typed: it then follows the name.
    const [typed, setTyped] = useState(category?.plural ?? null)
    const [color, setColor] = useState(category?.color ?? 'green')
    const [icon, setIcon] = useState(category?.icon ?? 'star')
    const plural = typed ?? many(name)
    const ready = name.trim() && plural.trim() && !busy

    return (
        <BottomSheet title={category ? 'Edit category' : 'Add a category'} onClose={onClose}>
            <form
                onSubmit={(e) => {
                    e.preventDefault()
                    if (ready) onSave({ name, plural, color, icon })
                }}
                style={{ display: 'contents' }}
            >
                <TextField label="Name" placeholder="Example: Junior" value={name} onChange={(e) => setName(e.target.value)} />
                <TextField label="Name for many" placeholder="Example: Juniors" value={plural} onChange={(e) => setTyped(e.target.value)} />
                <div role="group" aria-label="Color">
                    <b>Color</b>
                    <S.Choices>
                        {Object.entries(COLORS).map(([key, c]) => (
                            <S.Swatch key={key} type="button" $on={color === key} $color={c.color} aria-label={c.label} aria-pressed={color === key} onClick={() => setColor(key)}>
                                {color === key && <Icon name="check" size={22} stroke={3} />}
                            </S.Swatch>
                        ))}
                    </S.Choices>
                </div>
                <div role="group" aria-label="Icon">
                    <b>Icon</b>
                    <S.Choices>
                        {ICONS.map((key) => (
                            <S.IconChoice key={key} type="button" $on={icon === key} aria-label={`${key} icon`} aria-pressed={icon === key} onClick={() => setIcon(key)}>
                                <Icon name={key} />
                            </S.IconChoice>
                        ))}
                    </S.Choices>
                </div>
                <Button type="submit" icon="check" block disabled={!ready}>Save</Button>
                {category && onDelete && (
                    <Button variant="dangerText" icon="trash" block onClick={onDelete}>Delete this category</Button>
                )}
            </form>
        </BottomSheet>
    )
}

export default CategorySheet
