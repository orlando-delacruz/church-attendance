import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import useAuthStore from '../../stores/authStore'
import Logo from '../../components/Logo'
import Scene from '../../components/Scene'
import Button from '../../components/ui/Button'
import Icon from '../../components/ui/Icon'
import TextField from '../../components/ui/TextField'
import * as S from './LoginPage.styled'

const message = (error) =>
    /invalid login credentials/i.test(error)
        ? 'Wrong email or password. Please try again.'
        : 'Could not log in. Check your internet and try again.'

function LoginPage({ user }) {
    const navigate = useNavigate()
    // The page that sent them here to log in.
    const next = useLocation().state?.from || '/dashboard'
    const { login, loading, error } = useAuthStore()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')

    useEffect(() => {
        if (user) navigate(next, { replace: true })
    }, [navigate, next, user])

    const handleLogin = async (e) => {
        e.preventDefault()
        if (await login(email, password)) navigate(next, { replace: true })
    }

    return (
        <S.Container>
            <S.Art $short={Boolean(error)}>
                <Scene />
            </S.Art>
            <S.Panel>
                <S.Form onSubmit={handleLogin}>
                    <S.Badge>
                        <Logo size={100} />
                    </S.Badge>
                    <S.Title>
                        <h1>Welcome!</h1>
                        <p>Sabbath School Attendance</p>
                    </S.Title>
                    {error && (
                        <S.Alert role="alert">
                            <Icon name="alert" />
                            {message(error)}
                        </S.Alert>
                    )}
                    <TextField
                        label="Email"
                        icon="mail"
                        type="email"
                        name="email"
                        autoComplete="username"
                        placeholder="Your email"
                        error={Boolean(error)}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                    />
                    <TextField
                        label="Password"
                        icon="lock"
                        type="password"
                        name="password"
                        autoComplete="current-password"
                        placeholder="Your password"
                        error={Boolean(error)}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                    <Button type="submit" block disabled={loading}>
                        {loading ? 'Logging in…' : 'Log in'}
                    </Button>
                </S.Form>
            </S.Panel>
        </S.Container>
    )
}

export default LoginPage
