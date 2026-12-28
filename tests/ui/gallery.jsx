// Test page showing every shared piece. It is not part of the app build.
import { useState } from 'react'
import ReactDOM from 'react-dom/client'
import '../../src/assets/fonts/font.css'
import { AppThemeProvider } from '../../src/context/ThemeContext'
import LoadError from '../../src/components/LoadError'
import BottomSheet from '../../src/components/ui/BottomSheet'
import Button from '../../src/components/ui/Button'
import DateTile from '../../src/components/ui/DateTile'
import EmptyState from '../../src/components/ui/EmptyState'
import FamilyCard from '../../src/components/ui/FamilyCard'
import CategoryChips from '../../src/components/ui/CategoryChips'
import CategoryTiles from '../../src/components/ui/CategoryTiles'
import PersonAvatar from '../../src/components/ui/PersonAvatar'
import SearchField from '../../src/components/ui/SearchField'
import Skeleton from '../../src/components/ui/Skeleton'
import TextField from '../../src/components/ui/TextField'
import TickRow from '../../src/components/ui/TickRow'
import { GroupThumb } from '../../src/components/ui/GroupPhoto'
import { confirmDelete, showError } from '../../src/lib/dialogs'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { DEFAULT_CATEGORIES } from '../../src/lib/categories'

function Gallery() {
    const [search, setSearch] = useState('')
    const [group, setGroup] = useState('All')
    const [open, setOpen] = useState(false)
    const [result, setResult] = useState('nothing')

    return (
        <main style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: 16, maxWidth: 480 }}>
            <Button onClick={() => setOpen(true)}>Open sheet</Button>
            <Button variant="accent" icon="clip" block>Take attendance</Button>
            <Button variant="soft" icon="pencil">Change</Button>
            <Button variant="danger" icon="trash">Yes, delete</Button>
            <Button variant="dangerText" icon="trash">Delete this person</Button>
            <p>Result: {result}</p>
            <TextField label="Email" icon="mail" placeholder="Your email" />
            <TextField label="Password" icon="lock" type="password" />
            <SearchField label="Search a name" value={search} onChange={setSearch} />
            <CategoryChips value={group} onChange={setGroup} />
            <CategoryTiles totals={{ by: { Adult: 21, Youth: 12, Children: 9 } }} />
            <FamilyCard name="Santos" detail="1 of 2">
                <div style={{ display: 'flex', gap: 14, padding: 12, alignItems: 'center' }}>
                    <PersonAvatar name="Ana Santos" category="Adult" present />
                    <PersonAvatar name="Cara Santos" category="Children" />
                    <DateTile date="2026-12-19" />
                </div>
            </FamilyCard>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <GroupThumb />
                <div style={{ flex: 1 }}>
                    <TickRow person={{ name: 'Ana Santos', category: 'Adult' }} on onChange={() => {}} />
                </div>
            </div>
            <Skeleton rows={2} />
            <EmptyState icon="cal" title="Nothing here yet" text="Your saved Sabbaths will show here." />
            <LoadError onRetry={() => setResult('retried')} />
            {open && (
                <BottomSheet title="Add a person" onClose={() => setOpen(false)}>
                    <TextField label="Name" icon="user" />
                    <CategoryChips filter={false} value="Youth" onChange={() => {}} />
                    <Button
                        variant="dangerText"
                        onClick={async () => setResult((await confirmDelete('Delete Ana?', 'Gone.')) ? 'deleted' : 'kept')}
                    >
                        Delete
                    </Button>
                    <Button onClick={() => showError(new Error('could not save'))}>Fail</Button>
                </BottomSheet>
            )}
        </main>
    )
}

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: Infinity } } })
queryClient.setQueryData(['categories'], DEFAULT_CATEGORIES)

ReactDOM.createRoot(document.getElementById('root')).render(
    <AppThemeProvider>
        <QueryClientProvider client={queryClient}>
            <Gallery />
        </QueryClientProvider>
    </AppThemeProvider>
)
