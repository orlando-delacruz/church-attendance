import { Grid } from '../../components/layout/Page.styled'
import { GroupThumb } from '../../components/ui/GroupPhoto'
import Icon from '../../components/ui/Icon'
import * as S from './TakeAttendancePage.styled'

const here = (members, presentIds) => members.filter((m) => presentIds.includes(m.id)).length

// Inside one group: its people A to Z.
function FolderList({ folder, presentIds, onToggleAll, row }) {
    const full = folder.members.length > 0 && here(folder.members, presentIds) === folder.members.length

    if (!folder.members.length) return <S.Note>No one in this group yet. Add people from the People screen.</S.Note>

    return (
        <>
            <S.AllHere type="button" $full={full} onClick={onToggleAll}>
                {full ? 'Clear' : 'All here'}
            </S.AllHere>
            <S.List>{folder.members.map((m) => row(m))}</S.List>
        </>
    )
}

// All the groups. A search finds a person in any of them.
function Folders({ folders, search, presentIds, onOpen, row }) {
    const query = search.trim().toLowerCase()

    if (query) {
        const found = folders.flatMap((f) =>
            f.members.filter((m) => m.name.toLowerCase().includes(query)).map((m) => ({ m, group: f.name })))
        if (!found.length) return <S.Note>No one found.</S.Note>
        return <S.List>{found.map(({ m, group }) => row(m, group))}</S.List>
    }

    const cards = folders.map((f) => {
        const count = here(f.members, presentIds)
        const all = f.members.length
        return (
            <S.Folder type="button" key={f.id} onClick={() => onOpen(f.id)}>
                <GroupThumb photo={f.photo} />
                <span className="text">
                    <b>{f.name}</b>
                    <small>
                        {!all ? 'No people yet' : count === all ? 'Everyone is here' : count ? 'Partly marked' : 'No one marked yet'}
                    </small>
                </span>
                <S.Tally $here={count} $all={all}>{count} of {all}</S.Tally>
                <Icon name="right" size={20} />
            </S.Folder>
        )
    })
    return <Grid>{cards}</Grid>
}

FolderList.Folders = Folders

export default FolderList
