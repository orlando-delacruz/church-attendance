import styled from 'styled-components'
import { Card } from '../../components/layout/Page.styled'
import Button from '../../components/ui/Button'
import { discard, retry, sync } from '../../lib/offline/sync'
import { changes, useSyncStatus } from '../../lib/offline/useSyncStatus'
import { confirmDelete } from '../../lib/dialogs'
import { formatDate } from '../../lib/format'

const Box = styled(Card)`
    display: flex;
    flex-direction: column;
    gap: 12px;
    max-width: 560px;

    h2 {
        font-size: 20px;
    }

    p {
        color: ${({ theme }) => theme.textSecondary};
    }

    ul {
        display: flex;
        flex-direction: column;
        gap: 12px;
        list-style: none;
    }

    li {
        padding-top: 12px;
        border-top: 1px solid ${({ theme }) => theme.border};
    }

    li div {
        display: flex;
        gap: 8px;
        margin-top: 8px;
    }
`

const OTHER = {
    deleteMember: 'Delete a person',
    deleteFamily: 'Delete a family',
    deleteGroup: 'Delete a group',
    deletePosition: 'Delete a position',
    setGroupMembers: 'People in a group',
    savePhoto: 'Group photo',
    sortCategories: 'Category order',
    deleteCategory: 'Delete a category',
}

const describe = (op) => {
    if (op.type === 'saveAttendance') return `Attendance for ${formatDate(op.date)}`
    if (op.type === 'deleteSession') return `Delete attendance for ${formatDate(op.date)}`
    if (op.type === 'saveMember') return `Person: ${op.name}`
    if (op.type === 'saveFamily') return `Family: ${op.name}`
    if (op.type === 'saveGroup') return `Group: ${op.name}`
    if (op.type === 'saveCategory') return `Category: ${op.name}`
    if (op.type === 'savePosition') return `Position: ${op.name}`
    return OTHER[op.type] ?? 'A change'
}

const when = (time) =>
    time
        ? new Date(time).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
        : 'never'

function SyncCard() {
    const { waiting, failed, sending, offline, lastSync } = useSyncStatus()

    const remove = async (op) => {
        if (await confirmDelete('Remove this change?', `${describe(op)} will not be saved.`)) discard(op.key)
    }

    return (
        <Box aria-label="Saving to the internet">
            <h2>Saving to the internet</h2>
            <p>
                {waiting ? `${changes(waiting)} waiting.` : 'Nothing is waiting.'} Last updated: {when(lastSync)}.
                {offline && ' There is no internet right now.'}
            </p>
            <Button variant="soft" disabled={sending} onClick={() => sync()}>
                {sending ? 'Sending…' : 'Send now'}
            </Button>
            {failed.length > 0 && (
                <ul>
                    {failed.map((op) => (
                        <li key={op.key}>
                            <b>{describe(op)}</b>
                            <p>Not accepted: {op.error}</p>
                            <div>
                                <Button onClick={() => retry(op.key)}>Try again</Button>
                                <Button variant="dangerText" onClick={() => remove(op)}>Remove</Button>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </Box>
    )
}

export default SyncCard
