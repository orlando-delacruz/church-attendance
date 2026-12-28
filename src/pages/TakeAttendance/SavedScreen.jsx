import { useEffect, useRef } from 'react'
import Button from '../../components/ui/Button'
import CategoryTiles from '../../components/ui/CategoryTiles'
import Icon from '../../components/ui/Icon'
import * as S from './TakeAttendancePage.styled'

function SavedScreen({ totals, when, queued, onDone }) {
    const heading = useRef(null)
    // Move focus here so screen readers announce the result.
    useEffect(() => heading.current.focus(), [])

    return (
        <S.Saved>
            <S.Tick>
                <Icon name="check" size={70} stroke={2.8} />
            </S.Tick>
            <div>
                <h1 ref={heading} tabIndex={-1}>Saved!</h1>
                <p>
                    {totals.total} {totals.total === 1 ? 'person' : 'people'} came {when}
                </p>
                {queued && <p>Saved on this phone. It will be sent when there is internet.</p>}
            </div>
            <S.SavedTiles>
                <CategoryTiles totals={totals} />
            </S.SavedTiles>
            <Button variant="accent" block onClick={onDone}>Done</Button>
        </S.Saved>
    )
}

export default SavedScreen
