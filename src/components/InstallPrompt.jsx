import { useContext, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { UserContext } from '../context/UserContext'
import { isInstalled, isIos, useInstall } from '../lib/install'
import BottomSheet from './ui/BottomSheet'
import Button from './ui/Button'

// Asks every time the app is opened, and again after logging in, until it is installed.
function InstallPrompt() {
    const { canInstall, install } = useInstall()
    const stage = useContext(UserContext) ? 'in' : 'out'
    const [closedAt, setClosedAt] = useState(null)
    const { pathname } = useLocation()
    const ios = isIos()

    // Never over the Save button. A browser that cannot install gets no popup.
    if (isInstalled() || closedAt === stage || pathname.startsWith('/attendance') || !(canInstall || ios)) return null

    const close = () => setClosedAt(stage)

    return (
        <BottomSheet title="Install the app" onClose={close}>
            <p>Put this app on your home screen. It opens like your other apps, even with no internet.</p>
            {ios ? (
                <>
                    <ol style={{ paddingLeft: 22, lineHeight: 2 }}>
                        <li>Tap <b>Share</b> (the square with an arrow) in Safari.</li>
                        <li>Tap <b>Add to Home Screen</b>.</li>
                        <li>Tap <b>Add</b>.</li>
                    </ol>
                    <Button block onClick={close}>Got it</Button>
                </>
            ) : (
                <>
                    <Button icon="download" block onClick={install}>Install</Button>
                    <Button variant="soft" block onClick={close}>Later</Button>
                </>
            )}
        </BottomSheet>
    )
}

export default InstallPrompt
