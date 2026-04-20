// src/pages/LoginPage/LoginPage.jsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Icon } from '@iconify/react'
import useAuthStore from '../../stores/authStore'
import { LoadingSpinner } from '../../components/loading/loading'
import * as S from './LoginPage.styled'
import logo from '../../assets/logo.png'

function LoginPage({ user }) {
  const navigate = useNavigate()
  const { login, loading, error } = useAuthStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [focusedField, setFocusedField] = useState(null)

  useEffect(() => {
    if (user) {
      navigate('/dashboard')
    }
  }, [navigate, user])

  const handleLogin = async (e) => {
    e.preventDefault()
    const success = await login(email, password)
    if (success) {
      navigate('/dashboard')
    }
  }

  return (
    <S.Container>
      <S.Card>
        <S.Header>
          <S.LogoWrapper>
            <S.Logo src={logo} alt="Attendance Tracker Logo" />
          </S.LogoWrapper>
          <S.TitleGroup>
            <S.Title>Attendance Tracker</S.Title>
            <S.Subtitle>Sabbath School</S.Subtitle>
          </S.TitleGroup>
        </S.Header>

        {loading ? (
          <S.LoadingWrapper>
            <LoadingSpinner size={50} color="#F9A825" />
          </S.LoadingWrapper>
        ) : (
          <S.Form onSubmit={handleLogin}>
            <S.FieldsWrapper>
              <S.FormGroup>
                <S.Label htmlFor="email">Username</S.Label>
                <S.InputWrapper $focused={focusedField === 'email'}>
                  <Icon icon="mdi:account-outline" width={20} height={20} color="#F9A825" />
                  <S.Input
                    id="email"
                    type="email"
                    placeholder="Enter your username..."
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    required
                  />
                </S.InputWrapper>
              </S.FormGroup>

              <S.FormGroup>
                <S.Label htmlFor="password">Password</S.Label>
                <S.InputWrapper $focused={focusedField === 'password'}>
                  <Icon icon="mdi:lock-outline" width={20} height={20} color="#F9A825" />
                  <S.Input
                    id="password"
                    type="password"
                    placeholder="Enter your password..."
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    required
                  />
                </S.InputWrapper>
              </S.FormGroup>
            </S.FieldsWrapper>

            {error && <S.ErrorText>{error}</S.ErrorText>}

            <S.LoginButton type="submit" disabled={loading}>
              Login
            </S.LoginButton>
          </S.Form>
        )}
      </S.Card>
    </S.Container>
  )
}

export default LoginPage