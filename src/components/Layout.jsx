import styled from 'styled-components'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

function Layout({ children }) {
  const navigate = useNavigate()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  return (
    <Wrapper>
      <Header>
        <HeaderText>
          <AppTitle>Attendance Tracker</AppTitle>
          <AppSubtitle>Sabbath School</AppSubtitle>
        </HeaderText>
        <LogoutButton onClick={handleLogout}>Logout</LogoutButton>
      </Header>
      <Content>{children}</Content>
    </Wrapper>
  )
}

const Wrapper = styled.div`
  min-height: 100vh;
  background-color: #f0f4f8;
`

const Header = styled.div`
  background-color: #4f46e5;
  padding: 16px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
`

const HeaderText = styled.div``

const AppTitle = styled.h1`
  color: white;
  font-size: 18px;
  font-weight: 700;
`

const AppSubtitle = styled.p`
  color: #c7d2fe;
  font-size: 12px;
`

const LogoutButton = styled.button`
  background: transparent;
  border: 1px solid white;
  color: white;
  padding: 6px 14px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;

  &:hover {
    background: rgba(255,255,255,0.1);
  }
`

const Content = styled.div`
  padding: 24px;
  max-width: 600px;
  margin: 0 auto;
`

export default Layout