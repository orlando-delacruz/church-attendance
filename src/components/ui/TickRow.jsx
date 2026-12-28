import styled from 'styled-components'
import { useCategories } from '../../lib/useCategories'
import Icon from './Icon'
import PersonAvatar from './PersonAvatar'

const Person = styled.label`
    position: relative;
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: 68px;
    padding: 9px 16px;
    background: ${({ $on }) => ($on ? '#FFF9EC' : 'transparent')};
    cursor: pointer;

    & + & {
        border-top: 1px solid ${({ theme }) => theme.border};
    }

    /* The real checkbox stays for keyboard and screen readers, drawn by Box. */
    input {
        position: absolute;
        opacity: 0;
        width: 1px;
        height: 1px;
    }

    &:has(input:focus-visible) {
        outline: 3px solid ${({ theme }) => theme.accent};
        outline-offset: -3px;
    }

    .text {
        flex: 1;
        min-width: 0;
        overflow-wrap: anywhere;
    }

    b {
        display: block;
        font-size: 18px;
        font-weight: 600;
    }

    small {
        display: flex;
        align-items: center;
        gap: 5px;
        color: ${({ $color }) => $color};
        font-size: 14px;
        font-weight: 600;
    }
`

const Box = styled.span`
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border: 2px solid ${({ $on, theme }) => ($on ? theme.accent : theme.borderInput)};
    border-radius: 50%;
    background: ${({ $on, theme }) => ($on ? theme.accent : theme.surface)};
    color: ${({ theme }) => theme.textOnAccent};
`

// A person with a checkbox. note: extra words after Adult / Youth / Child.
function TickRow({ person, on, onChange, note }) {
    const category = useCategories().of(person.category)

    return (
        <Person $on={on} $color={category.color}>
            <input type="checkbox" checked={on} onChange={onChange} />
            <PersonAvatar name={person.name} category={person.category} present={on} />
            <span className="text">
                <b>{person.name}</b>
                <small>
                    <Icon name={category.icon} size={16} />
                    {note ? `${category.name}, ${note}` : category.name}
                </small>
            </span>
            <Box $on={on} aria-hidden="true">
                {on && <Icon name="check" size={23} stroke={3} />}
            </Box>
        </Person>
    )
}

export default TickRow
