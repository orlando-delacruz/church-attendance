import { useState } from 'react'
import { useCategories } from '../../lib/useCategories'
import Icon from '../../components/ui/Icon'
import PersonAvatar from '../../components/ui/PersonAvatar'
import * as S from './PeopleTable.styled'

// Computer layout: families on the left, the chosen family's people in a table.
// shown: [{ family, people }] as filtered by the search and group buttons.
function PeopleTable({ shown, onEditPerson, onEditFamily }) {
    const { of: categoryOf } = useCategories()
    const [chosen, setChosen] = useState(null)
    // A search or filter can hide the chosen family; then everyone is listed.
    const current = shown.find(({ family }) => family.id === chosen)

    const rows = current
        ? current.people.map((person) => ({ person }))
        : shown.flatMap(({ family, people }) => people.map((person) => ({ person, family: family.family_name })))
    const everyone = shown.reduce((sum, { people }) => sum + people.length, 0)

    const choice = (id, name, count) => (
        <li key={id ?? 'all'}>
            <S.Family type="button" aria-pressed={(current?.family.id ?? null) === id} onClick={() => setChosen(id)}>
                <span>{name}</span>
                <small>{count}</small>
            </S.Family>
        </li>
    )

    return (
        <S.Split>
            <S.Families aria-label="Families">
                <ul>
                    {choice(null, 'All families', everyone)}
                    {shown.map(({ family, people }) => choice(family.id, family.family_name, people.length))}
                </ul>
            </S.Families>

            <S.Panel aria-label={current ? current.family.family_name : 'All families'}>
                <S.Title>
                    <Icon name={current ? 'house' : 'people'} size={26} />
                    <h2>{current ? current.family.family_name : 'All families'}</h2>
                    {current && (
                        <S.Edit
                            type="button"
                            aria-label={`Edit ${current.family.family_name} family`}
                            onClick={() => onEditFamily(current.family)}
                        >
                            <Icon name="pencil" size={17} />
                            Edit family
                        </S.Edit>
                    )}
                </S.Title>

                {rows.length === 0 ? (
                    <S.Empty>No one in this family yet.</S.Empty>
                ) : (
                    <S.Table>
                        <thead>
                            <tr>
                                <th scope="col">Name</th>
                                <th scope="col" className="group">Group</th>
                                <th scope="col">Category</th>
                                <th scope="col">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map(({ person, family }) => {
                                const category = categoryOf(person.category)
                                return (
                                    <tr key={person.id}>
                                        <td>
                                            <S.Name>
                                                <PersonAvatar name={person.name} category={person.category} />
                                                <span>
                                                    <b>{person.name}</b>
                                                    {family && <small>{family}</small>}
                                                    {person.group && <small className="group">{person.group}</small>}
                                                </span>
                                            </S.Name>
                                        </td>
                                        <td className="group">{person.group ?? 'No group'}</td>
                                        <td>
                                            <S.Tag $color={category.color} $soft={category.soft}>{category.name}</S.Tag>
                                        </td>
                                        <td>
                                            <S.Edit type="button" aria-label={`Edit ${person.name}`} onClick={() => onEditPerson(person)}>
                                                <Icon name="pencil" size={17} />
                                                Edit
                                            </S.Edit>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </S.Table>
                )}
            </S.Panel>
        </S.Split>
    )
}

export default PeopleTable
