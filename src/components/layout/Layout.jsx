import { Link, useLocation } from 'react-router-dom'
import Logo from '../Logo'
import SyncStatus from '../SyncStatus'
import Icon from '../ui/Icon'
import * as S from './Layout.styled'

const LINKS = [
    { label: 'Home', path: '/dashboard', icon: 'home' },
    { label: 'People', path: '/members', icon: 'people' },
    { label: 'Attendance', path: '/attendance/take', icon: 'clip', main: true },
    { label: 'History', path: '/history', icon: 'history' },
    { label: 'Account', path: '/account', icon: 'user' },
]

// hideNav: on phones, for a screen that has its own bottom bar.
function Layout({ children, hideNav = false }) {
    const { pathname } = useLocation()

    return (
        <S.Wrapper>
            <S.Nav aria-label="Main" $hide={hideNav}>
                <S.Brand>
                    <Logo size={54} />
                    <b>Sabbath School<br />Attendance</b>
                </S.Brand>
                {LINKS.map(({ label, path, icon, main }) => {
                    // Groups and categories are part of People.
                    const active = pathname.startsWith(path) || (path === '/members' && /^\/(groups|categories)/.test(pathname))
                    return (
                        <S.Item
                            key={path}
                            as={Link}
                            to={path}
                            $main={main}
                            $active={active}
                            aria-current={active ? 'page' : undefined}
                        >
                            <S.ItemIcon $main={main} $active={active}>
                                <Icon name={icon} size={main ? 28 : 24} />
                            </S.ItemIcon>
                            {label}
                        </S.Item>
                    )
                })}
            </S.Nav>
            <S.Content $hideNav={hideNav}>
                <SyncStatus />
                {children}
            </S.Content>
        </S.Wrapper>
    )
}

export default Layout
