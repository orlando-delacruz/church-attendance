import styled from 'styled-components'
import { GROUPS } from '../../lib/groups'
import Icon from './Icon'

const Row = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
`

const Chip = styled.button`
    display: flex;
    flex: 1 1 auto;
    align-items: center;
    justify-content: center;
    gap: 4px;
    min-height: 46px;
    padding: 0 7px;
    border: 1.5px solid ${({ $on, $color, theme }) => ($on ? $color : theme.border)};
    border-radius: 15px;
    background: ${({ $on, $color, theme }) => ($on ? $color : theme.surface)};
    color: ${({ $on, $color }) => ($on ? '#ffffff' : $color)};
    font-size: 14px !important;
    font-weight: 700;
    cursor: pointer;
`

const ALL = { many: 'All', icon: 'people', color: '#004B3C' }

// As a filter it shows "All" and plural names; in a form, one singular choice.
function GroupChips({ value, onChange, filter = true, label = 'Category' }) {
    const options = [...(filter ? [['All', ALL]] : []), ...Object.entries(GROUPS)]

    return (
        <Row role="group" aria-label={label}>
            {options.map(([key, group]) => (
                <Chip
                    key={key}
                    type="button"
                    $on={value === key}
                    $color={group.color}
                    aria-pressed={value === key}
                    onClick={() => onChange(key)}
                >
                    <Icon name={group.icon} size={19} />
                    {filter ? group.many : group.one}
                </Chip>
            ))}
        </Row>
    )
}

export default GroupChips
