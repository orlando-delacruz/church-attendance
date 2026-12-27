import { useContext, useState } from 'react'
import styled from 'styled-components'
import Layout from '../../components/layout'
import { PageHeader } from '../../components/layout/Page'
import { Body } from '../../components/layout/Page.styled'
import ListRow from '../../components/ui/ListRow'
import { UserContext } from '../../context/UserContext'
import { clearPhone, sync } from '../../lib/offline/sync'
import { useSyncStatus } from '../../lib/offline/useSyncStatus'
import SyncCard from './SyncCard'
import { confirmLogout, confirmUnsentLogout, showError } from '../../lib/dialogs'
import { isInstalled, isIos, useInstall } from '../../lib/install'
import { supabase } from '../../lib/supabase'
import { confirmLeave } from '../../lib/useUnsavedGuard'
import { HelpSheet, IosInstallSheet } from './HelpSheets'

const Box = styled.div`
    overflow: hidden;
    max-width: 560px;
    border-radius: ${({ theme }) => theme.radius.xl};
    box-shadow: ${({ theme }) => theme.shadow};
`

function AccountPage() {
    const user = useContext(UserContext)
    const { waiting, failed } = useSyncStatus()
    const { canInstall, install } = useInstall()
    const [sheet, setSheet] = useState(null)
    const ios = !isInstalled() && isIos()

    const logOut = async () => {
        const unsent = waiting + failed.length
        if (unsent) {
            const choice = await confirmUnsentLogout(unsent)
            if (choice === 'send') sync()
            if (choice !== 'logout') return
        } else if (!(await confirmLogout())) return
        if (!(await confirmLeave())) return
        // 'local' keeps the same account signed in on other devices.
        // Offline you could not log in again, so logging out needs internet.
        const refused = !navigator.onLine || (await supabase.auth.signOut({ scope: 'local' })).error
        if (refused) return showError(new Error('Logging out needs internet. Try again later.'))
        // Names must not stay on a logged-out phone.
        await clearPhone()
        window.location.href = '/login'
    }

    return (
        <Layout>
            <PageHeader title="Account" subtitle={user?.email} />
            <Body>
                <SyncCard />
                <Box>
                    <ListRow icon="help" tone="purple" title="How to use this app" detail="4 easy steps" onClick={() => setSheet('help')} />
                    {(canInstall || ios) && (
                        <ListRow
                            icon="download"
                            tone="gold"
                            title="Install the app"
                            detail="Put it on your home screen"
                            onClick={ios ? () => setSheet('ios') : install}
                        />
                    )}
                    <ListRow icon="out" tone="red" title="Log out" detail="Only on this phone" onClick={logOut} />
                </Box>
            </Body>
            {sheet === 'help' && <HelpSheet onClose={() => setSheet(null)} />}
            {sheet === 'ios' && <IosInstallSheet onClose={() => setSheet(null)} />}
        </Layout>
    )
}

export default AccountPage
