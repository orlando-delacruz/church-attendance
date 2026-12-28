import { GroupBanner } from '../../components/ui/GroupPhoto'
import Icon from '../../components/ui/Icon'
import { IconTile } from '../../components/ui/ListRow'
import PersonAvatar from '../../components/ui/PersonAvatar'
import { useCategories } from '../../lib/useCategories'
import * as S from './GroupsPage.styled'

export function PeopleList({ people }) {
    const { of } = useCategories()
    return people.map((person) => {
        const category = of(person.category)
        return (
            <S.Person key={person.id} $color={category.color}>
                <PersonAvatar name={person.name} category={person.category} />
                <span>
                    <b>{person.name}</b>
                    <small>{category.name}</small>
                </span>
            </S.Person>
        )
    })
}

// One group: its photo, its officers and its people.
function GroupView({ group, onPosition, onChoose }) {
    return (
        <>
            {group.photo && <GroupBanner photo={group.photo} name={group.name} />}

            <S.Card aria-label="Officers">
                <S.Head>
                    <Icon name="badge" />
                    <h2>Officers</h2>
                    <S.Pill type="button" onClick={() => onPosition()}>
                        <Icon name="plus" size={17} />
                        Add position
                    </S.Pill>
                </S.Head>
                {group.positions.length === 0 && <S.Note>No positions yet.</S.Note>}
                {group.positions.map((position) => (
                    <S.Position type="button" key={position.id} onClick={() => onPosition(position)}>
                        <IconTile name="badge" tone="gold" />
                        <span className="text">
                            <b>{position.name}</b>
                            <small>{position.holders.map((m) => m.name).join(', ') || 'No one yet'}</small>
                        </span>
                        <Icon name="pencil" size={19} />
                    </S.Position>
                ))}
            </S.Card>

            <S.Card aria-label="People">
                <S.Head>
                    <Icon name="people" />
                    <h2>People ({group.members.length})</h2>
                    <S.Pill type="button" onClick={onChoose}>Choose people</S.Pill>
                </S.Head>
                {group.members.length === 0 && <S.Note>No one in this group yet.</S.Note>}
                <PeopleList people={group.members} />
            </S.Card>
        </>
    )
}

export default GroupView
