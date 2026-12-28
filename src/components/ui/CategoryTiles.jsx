import styled from 'styled-components'
import { useCategories } from '../../lib/useCategories'
import Icon from './Icon'

const Row = styled.ul`
    display: grid;
    grid-template-columns: repeat(${({ $columns }) => $columns}, minmax(0, 1fr));
    gap: 10px;
    list-style: none;
`

const Tile = styled.li`
    min-width: 0;
    padding: 12px;
    border-radius: ${({ theme }) => theme.radius.lg};
    background: ${({ $soft }) => $soft};
    color: ${({ $color }) => $color};
    overflow-wrap: anywhere;

    strong {
        display: block;
        margin-top: 6px;
        font-size: 26px;
        line-height: 1.1;
    }

    span {
        font-size: 14px;
        font-weight: 600;
    }
`

// totals: as returned by countByCategory.
function CategoryTiles({ totals }) {
    const { list } = useCategories()
    // Three or fewer in one line; four as two by two; more in rows of three.
    const columns = list.length === 4 ? 2 : Math.min(list.length, 3)

    return (
        <Row $columns={columns}>
            {list.map((category) => (
                <Tile key={category.id} $soft={category.soft} $color={category.color}>
                    <Icon name={category.icon} size={26} />
                    <strong>{totals ? totals.by[category.id] ?? 0 : '—'}</strong>
                    <span>{category.plural}</span>
                </Tile>
            ))}
        </Row>
    )
}

export default CategoryTiles
