// src/components/Layout/Layout.jsx
import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Icon } from '@iconify/react'
import { supabase } from '../../lib/supabase'
import { confirmLeave } from '../../lib/useUnsavedGuard'
import logo from '../../assets/logo.png'
import * as S from './Layout.styled'

const NAV_LINKS = [
  { label: 'Dashboard', path: '/dashboard', icon: 'mdi:view-dashboard-outline' },
  { label: 'Attendance', path: '/attendance/take', icon: 'mdi:calendar-check-outline' },
  { label: 'Members', path: '/members', icon: 'mdi:account-group-outline' },
  { label: 'Families', path: '/families', icon: 'mdi:home-group' },
  { label: 'History', path: '/history', icon: 'mdi:history' },
]

/* ── Declared outside Layout to avoid "components created during render" error ── */
function SidebarContent({ location, onNav, onLogout }) {
  return (
    <>
      <S.SidebarHeader>
        <S.SidebarLogo src={logo} alt="Logo" />
        <S.SidebarBrandText>
          <S.SidebarTitle>Attendance Tracker</S.SidebarTitle>
          <S.SidebarSubtitle>Sabbath School</S.SidebarSubtitle>
        </S.SidebarBrandText>
      </S.SidebarHeader>

      <S.NavList>
        {NAV_LINKS.map(({ label, path, icon }) => {
          const active = location.pathname.startsWith(path)
          return (
            <S.NavItem key={path}>
              <S.NavLink $active={active} onClick={() => onNav(path)}>
                <Icon icon={icon} width={18} height={18} />
                {label}
              </S.NavLink>
            </S.NavItem>
          )
        })}
      </S.NavList>

      <S.SidebarFooter>
        <S.LogoutButton onClick={onLogout}>
          <Icon icon="mdi:logout" width={18} height={18} />
          Logout
        </S.LogoutButton>
      </S.SidebarFooter>
    </>
  )
}

function Layout({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const handleLogout = async () => {
    if (!(await confirmLeave())) return
    // 'local' keeps the same account signed in on other devices.
    await supabase.auth.signOut({ scope: 'local' })
    window.location.href = '/login'
  }

  const handleNav = (path) => {
    navigate(path)
    setDrawerOpen(false)
  }

  return (
    <S.Wrapper>
      {/* ── Mobile top bar ── */}
      <S.TopBar>
        <S.BrandGroup>
          <S.LogoImg src={logo} alt="Logo" />
          <S.BrandText>
            <S.AppTitle>Attendance Tracker</S.AppTitle>
            <S.AppSubtitle>Sabbath School</S.AppSubtitle>
          </S.BrandText>
        </S.BrandGroup>
        <S.MenuButton
          onClick={() => setDrawerOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          <Icon
            icon={drawerOpen ? 'mdi:close' : 'mdi:menu'}
            width={24}
            height={24}
            color="#F9A825"
          />
        </S.MenuButton>
      </S.TopBar>

      {/* ── Mobile overlay ── */}
      <S.Overlay $open={drawerOpen} onClick={() => setDrawerOpen(false)} />

      {/* ── Sidebar ── */}
      <S.Sidebar $open={drawerOpen}>
        <SidebarContent
          location={location}
          onNav={handleNav}
          onLogout={handleLogout}
        />
      </S.Sidebar>

      {/* ── Page content ── */}
      <S.Content>{children}</S.Content>
    </S.Wrapper>
  )
}

export default Layout