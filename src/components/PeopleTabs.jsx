import { Link } from 'react-router-dom'
import styled from 'styled-components'

const Tabs = styled.nav`
    display: flex;
    gap: 4px;
    max-width: 420px;
    padding: 4px;
    border-radius: 17px;
    background: ${({ theme }) => theme.primaryLight};
`

const Tab = styled(Link)`
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
    min-height: 44px;
    border-radius: 14px;
    font-size: 15px;
    background: ${({ $on, theme }) => ($on ? theme.primary : 'transparent')};
    color: ${({ $on, theme }) => ($on ? '#ffffff' : theme.primary)};
    font-weight: 700;
`

const TABS = [['Families', '/members'], ['Groups', '/groups'], ['Categories', '/categories']]

// The ways to look at people.
function PeopleTabs({ current }) {
    return (
        <Tabs aria-label="Show people by">
            {TABS.map(([label, path]) => (
                <Tab key={path} to={path} $on={current === label} aria-current={current === label ? 'page' : undefined}>
                    {label}
                </Tab>
            ))}
        </Tabs>
    )
}

export default PeopleTabs
