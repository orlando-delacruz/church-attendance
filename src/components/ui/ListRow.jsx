import styled from 'styled-components'
import Icon from './Icon'
import { Row } from './ListRow.styled'

const Tile = styled.span`
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 50px;
    height: 50px;
    border-radius: 16px;
    background: ${({ $bg }) => $bg};
    color: ${({ $color }) => $color};
`

const TONES = {
    green: ['#D3E9E0', '#004B3C'],
    gold: ['#FFF3D9', '#7A4B00'],
    purple: ['#E9E6FB', '#5546C2'],
    teal: ['#DCF0F3', '#0B6E7F'],
    red: ['#FBE9E7', '#B3261E'],
}

export function IconTile({ name, tone = 'green', size = 26 }) {
    const [bg, color] = TONES[tone]
    return (
        <Tile $bg={bg} $color={color}>
            <Icon name={name} size={size} />
        </Tile>
    )
}

function ListRow({ icon, tone, title, detail, ...rest }) {
    return (
        <Row type="button" {...rest}>
            <IconTile name={icon} tone={tone} />
            <span className="text">
                <b>{title}</b>
                {detail && <small>{detail}</small>}
            </span>
            <Icon name="right" size={20} />
        </Row>
    )
}

export default ListRow
