import styled from 'styled-components'
import { GROUPS } from '../../lib/groups'
import Icon from './Icon'

const Row = styled.ul`
    display: flex;
    gap: 10px;
    list-style: none;
`

const Tile = styled.li`
    flex: 1;
    min-width: 0;
    padding: 12px;
    border-radius: ${({ theme }) => theme.radius.lg};
    background: ${({ $soft }) => $soft};
    color: ${({ $color }) => $color};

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

// totals: { adult, youth, children }, as returned by countByGroup.
function GroupTiles({ totals }) {
    return (
        <Row>
            {Object.entries(GROUPS).map(([key, group]) => (
                <Tile key={key} $soft={group.soft} $color={group.color}>
                    <Icon name={group.icon} size={26} />
                    <strong>{totals?.[key.toLowerCase()] ?? '—'}</strong>
                    <span>{group.many}</span>
                </Tile>
            ))}
        </Row>
    )
}

export default GroupTiles
