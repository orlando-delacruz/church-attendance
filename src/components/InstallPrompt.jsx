import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import styled from 'styled-components'
import { useInstall } from '../lib/install'
import Button from './ui/Button'
import { IconTile } from './ui/ListRow'

const Banner = styled.aside`
    position: fixed;
    z-index: 45;
    left: 12px;
    right: 12px;
    bottom: calc(110px + env(safe-area-inset-bottom));
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
    max-width: 440px;
    margin-inline: auto;
    padding: 14px;
    border-radius: ${({ theme }) => theme.radius.xl};
    background: ${({ theme }) => theme.surface};
    box-shadow: ${({ theme }) => theme.shadowMd};

    p {
        flex: 1 1 160px;
        font-weight: 700;
    }

    button {
        min-height: 46px;
        padding: 0 16px;
        font-size: 16px;
    }

    @media (min-width: 768px) {
        left: auto;
        right: 24px;
        bottom: 24px;
    }
`

function InstallPrompt() {
    const { canInstall, install } = useInstall()
    const [dismissed, setDismissed] = useState(false)
    const { pathname } = useLocation()

    // Never over the Save button or the login form.
    if (!canInstall || dismissed || pathname === '/login' || pathname.startsWith('/attendance')) return null

    return (
        <Banner aria-label="Install the app">
            <IconTile name="download" tone="gold" />
            <p>Put this app on your home screen</p>
            <Button onClick={install}>Install</Button>
            <Button variant="soft" onClick={() => setDismissed(true)}>Later</Button>
        </Banner>
    )
}

export default InstallPrompt
