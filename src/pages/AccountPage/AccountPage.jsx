import { useContext } from 'react'
import styled from 'styled-components'
import Layout from '../../components/layout'
import { PageHeader } from '../../components/layout/Page'
import { Body } from '../../components/layout/Page.styled'
import ListRow from '../../components/ui/ListRow'
import { UserContext } from '../../context/UserContext'
import { supabase } from '../../lib/supabase'
import { confirmLeave } from '../../lib/useUnsavedGuard'

const Box = styled.div`
    overflow: hidden;
    max-width: 560px;
    border-radius: ${({ theme }) => theme.radius.xl};
    box-shadow: ${({ theme }) => theme.shadow};
`

function AccountPage() {
    const user = useContext(UserContext)

    const logOut = async () => {
        if (!(await confirmLeave())) return
        // 'local' keeps the same account signed in on other devices.
        await supabase.auth.signOut({ scope: 'local' })
        window.location.href = '/login'
    }

    return (
        <Layout>
            <PageHeader title="Account" subtitle={user?.email} />
            <Body>
                <Box>
                    <ListRow icon="out" tone="red" title="Log out" detail="Only on this phone" onClick={logOut} />
                </Box>
            </Body>
        </Layout>
    )
}

export default AccountPage
