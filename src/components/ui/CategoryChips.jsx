import styled from 'styled-components'
import { useCategories } from '../../lib/useCategories'
import Icon from './Icon'

// Up to four share a line; more go into rows of three.
const Row = styled.div`
    display: ${({ $many }) => ($many ? 'grid' : 'flex')};
    grid-template-columns: repeat(3, minmax(0, 1fr));
    flex-wrap: wrap;
    gap: 6px;

    @media (min-width: 900px) {
        display: flex;
    }
`

const Chip = styled.button`
    display: flex;
    flex: 1 1 auto;
    align-items: center;
    justify-content: center;
    gap: 4px;
    min-width: 0;
    min-height: 46px;
    padding: 0 7px;
    border: 1.5px solid ${({ $on, $color, theme }) => ($on ? $color : theme.border)};
    border-radius: 15px;
    background: ${({ $on, $color, theme }) => ($on ? $color : theme.surface)};
    color: ${({ $on, $color }) => ($on ? '#ffffff' : $color)};
    font-size: 14px !important;
    font-weight: 700;
    overflow-wrap: anywhere;
    cursor: pointer;
`

const ALL = { id: 'All', plural: 'All', icon: 'people', color: '#004B3C' }

// As a filter it shows "All" and plural names; in a form, one singular choice.
function CategoryChips({ value, onChange, filter = true, label = 'Category' }) {
    const { list } = useCategories()
    const options = filter ? [ALL, ...list] : list

    return (
        <Row role="group" aria-label={label} $many={options.length > 4}>
            {options.map((category) => (
                <Chip
                    key={category.id}
                    type="button"
                    $on={value === category.id}
                    $color={category.color}
                    aria-pressed={value === category.id}
                    onClick={() => onChange(category.id)}
                >
                    <Icon name={category.icon} size={19} />
                    {filter ? category.plural : category.name}
                </Chip>
            ))}
        </Row>
    )
}

export default CategoryChips
