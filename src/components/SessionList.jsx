import { Link } from 'react-router-dom'
import styled from 'styled-components'
import { cameText, formatDate, sessionTotals } from '../lib/format'
import DateTile from './ui/DateTile'
import Icon from './ui/Icon'

const List = styled.ul`
    overflow: hidden;
    list-style: none;
    border-radius: ${({ theme }) => theme.radius.xl};
    background: ${({ theme }) => theme.surface};
    box-shadow: ${({ theme }) => theme.shadow};

    li + li {
        border-top: 1px solid ${({ theme }) => theme.border};
    }

    a {
        display: flex;
        align-items: center;
        gap: 14px;
        min-height: 72px;
        padding: 9px 16px 9px 12px;
        color: ${({ theme }) => theme.textPrimary};
        font-size: 17px;
    }

    a > span:nth-child(2) {
        flex: 1;
    }

    strong {
        font-size: 22px;
    }
`



// Saved dates, newest first, each one opening its detail page.
function SessionList({ sessions }) {
    return (
        <List>
            {sessions.map((session) => {
                const { total } = sessionTotals(session)
                return (
                    <li key={session.id}>
                        <Link
                            to={`/history/${session.id}`}
                            aria-label={`${formatDate(session.date)}, ${total} ${cameText(total)}`}
                        >
                            <DateTile date={session.date} />
                            <span>
                                <strong>{total}</strong> {cameText(total)}
                            </span>
                            <Icon name="right" size={20} />
                        </Link>
                    </li>
                )
            })}
        </List>
    )
}

export default SessionList
