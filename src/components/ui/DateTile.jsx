import styled from 'styled-components'

const Tile = styled.span`
    display: flex;
    flex: none;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 50px;
    height: 54px;
    border-radius: 15px;
    background: ${({ theme }) => theme.accentSoft};
    color: ${({ theme }) => theme.accentInk};
    line-height: 1.05;
    font-size: 13px;
    font-weight: 700;

    strong {
        font-size: 21px;
    }
`

// date: yyyy-MM-dd
function DateTile({ date }) {
    const day = new Date(`${date}T00:00:00`)

    return (
        <Tile aria-hidden="true">
            {day.toLocaleDateString('en-US', { month: 'short' })}
            <strong>{day.getDate()}</strong>
        </Tile>
    )
}

export default DateTile
