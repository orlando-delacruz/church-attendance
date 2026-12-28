import { useState } from 'react'
import BottomSheet from '../../components/ui/BottomSheet'
import Button from '../../components/ui/Button'
import Icon from '../../components/ui/Icon'
import * as S from './CategoriesPage.styled'

const people = (n) => `${n} ${n === 1 ? 'person' : 'people'}`

// Before deleting a category with people: choose where they go.
function MoveSheet({ category, others, busy, onMove, onClose }) {
    const [target, setTarget] = useState('')

    return (
        <BottomSheet title={`Delete ${category.plural}?`} onClose={onClose}>
            <p>{people(category.total)} in it. Which category should they move to?</p>
            <div role="radiogroup" aria-label="Move to" style={{ display: 'contents' }}>
                {others.map((c) => (
                    <S.Target key={c.id} $on={target === c.id}>
                        <S.Badge $soft={c.soft} $color={c.color}>
                            <Icon name={c.icon} />
                        </S.Badge>
                        <b>{c.plural}</b>
                        <input type="radio" name="move-to" checked={target === c.id} onChange={() => setTarget(c.id)} />
                    </S.Target>
                ))}
            </div>
            <Button variant="danger" block disabled={!target || busy} onClick={() => onMove(target)}>
                Move {people(category.total)} and delete
            </Button>
            <Button variant="soft" block onClick={onClose}>Keep {category.plural}</Button>
        </BottomSheet>
    )
}

export default MoveSheet
