import styled from 'styled-components'
import { Card } from '../../components/layout/Page.styled'

const Box = styled(Card)`
    h2 {
        margin-bottom: 6px;
        color: ${({ theme }) => theme.primary};
        font-size: 19px;
    }

    ul {
        list-style: none;
    }

    li {
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: 40px;
    }

    b {
        flex: 0 0 110px;
        overflow-wrap: anywhere;
    }

    li > span:nth-child(2) {
        flex: 1;
        height: 10px;
        overflow: hidden;
        border-radius: 5px;
        background: ${({ theme }) => theme.primaryLight};
    }

    i {
        display: block;
        height: 10px;
        background: ${({ theme }) => theme.primary};
    }

    small {
        flex: none;
        min-width: 56px;
        color: ${({ theme }) => theme.textSecondary};
        font-size: 15px;
        font-weight: 700;
        text-align: right;
    }
`

// How many of each group came.
function ByGroup({ tallies }) {
    return (
        <Box aria-label="By group">
            <h2>By group</h2>
            <ul>
                {tallies.map(({ name, here, all }) => (
                    <li key={name}>
                        <b>{name}</b>
                        <span aria-hidden="true">
                            <i style={{ width: `${Math.round((here / all) * 100)}%` }} />
                        </span>
                        <small>{here} of {all}</small>
                    </li>
                ))}
            </ul>
        </Box>
    )
}

export default ByGroup
