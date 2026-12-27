import { Link } from 'react-router-dom'
import styled from 'styled-components'
import { changes, useSyncStatus } from '../lib/offline/useSyncStatus'
import Icon from './ui/Icon'

const Strip = styled(Link)`
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 44px;
    padding: 6px 16px;
    padding-top: calc(6px + env(safe-area-inset-top));
    background: ${({ $problem, theme }) => ($problem ? theme.dangerLight : theme.accentSoft)};
    color: ${({ $problem, theme }) => ($problem ? theme.danger : theme.accentInk)};
    font-size: 15px;
    font-weight: 700;
    text-align: center;
`

// Shown only when there is something to know: offline, waiting or refused changes.
function SyncStatus() {
    const { offline, waiting, failed, sending } = useSyncStatus()
    let text = ''
    if (failed.length) text = `${changes(failed.length)} could not be saved. Tap to see.`
    else if (offline) text = waiting ? `Offline. ${changes(waiting)} waiting.` : 'Offline. You can keep working.'
    else if (waiting) text = sending ? `Sending ${changes(waiting)}…` : `${changes(waiting)} waiting to be sent.`

    // The status region stays, so screen readers hear changes.
    return (
        <div role="status">
            {text && (
                <Strip to="/account" $problem={failed.length > 0}>
                    <Icon name={failed.length ? 'alert' : 'offline'} size={20} />
                    {text}
                </Strip>
            )}
        </div>
    )
}

export default SyncStatus
