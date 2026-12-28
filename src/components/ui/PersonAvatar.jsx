import styled from 'styled-components'
import { useCategories } from '../../lib/useCategories'

const Circle = styled.span`
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 48px;
    height: 48px;
    border-radius: 50%;
    background: ${({ $present, $soft, theme }) => ($present ? theme.accent : $soft)};
    color: ${({ $present, $color, theme }) => ($present ? theme.textOnAccent : $color)};
    font-weight: 700;
`

const initials = (name) =>
    name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]).join('').toUpperCase()

function PersonAvatar({ name, category, present = false }) {
    const group = useCategories().of(category)

    return (
        <Circle aria-hidden="true" $present={present} $soft={group.soft} $color={group.color}>
            {initials(name)}
        </Circle>
    )
}

export default PersonAvatar
