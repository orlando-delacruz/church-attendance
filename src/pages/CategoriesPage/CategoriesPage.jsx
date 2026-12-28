import { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import Layout from '../../components/layout'
import { PageHeader } from '../../components/layout/Page'
import { Body } from '../../components/layout/Page.styled'
import LoadError from '../../components/LoadError'
import PeopleTabs from '../../components/PeopleTabs'
import Icon from '../../components/ui/Icon'
import Skeleton from '../../components/ui/Skeleton'
import { styled } from '../../lib/categories'
import { confirmDelete, confirmDuplicate } from '../../lib/dialogs'
import { useSave } from '../../lib/useSave'
import { deleteCategory, getCategories, saveCategory, sortCategories } from '../../services/categoriesService'
import * as M from '../MembersPage/MemberPage.styled'
import CategorySheet from './CategorySheet'
import MoveSheet from './MoveSheet'
import * as S from './CategoriesPage.styled'

const count = (n, one, many) => `${n} ${n === 1 ? one : many}`

function CategoriesPage() {
    const queryClient = useQueryClient()
    // null, or { type: 'edit' | 'move', category? }
    const [sheet, setSheet] = useState(null)
    const close = () => setSheet(null)

    const { data, isLoading, isLoadingError, refetch } = useQuery({ queryKey: ['categories'], queryFn: getCategories })
    const list = (data ?? []).map(styled)

    const { mutate: keep, isPending: saving } = useSave(saveCategory, 'Category Saved!', close)
    const { mutate: remove, isPending: removing } = useSave(deleteCategory, 'Category Deleted!', close)
    const { mutate: reorder } = useSave(sortCategories, 'Order Saved!')

    // isMutating is up to date at once, unlike isPending: stops a second fast submit.
    const idle = () => !queryClient.isMutating()

    const submit = async (values) => {
        const { category } = sheet
        if (!idle()) return
        if (!(await confirmDuplicate('Category', values.name, list, category?.id)) || !idle()) return
        // A new one goes to the end; the arrows move it.
        const sort = category?.sort ?? Math.max(0, ...list.map((c) => c.sort)) + 1
        keep({ id: category?.id, sort, ...values })
    }

    const askDelete = async () => {
        const { category } = sheet
        if (category.total) return setSheet({ type: 'move', category })
        if (await confirmDelete(`Delete ${category.plural}?`, 'You cannot undo this.')) remove({ id: category.id })
    }

    const move = (from, by) => {
        if (!idle()) return
        const ids = list.map((c) => c.id)
        ;[ids[from], ids[from + by]] = [ids[from + by], ids[from]]
        reorder(ids)
    }

    const total = list.reduce((sum, c) => sum + c.total, 0)

    return (
        <Layout>
            <PageHeader
                title="People"
                subtitle={data ? `${count(total, 'person', 'people')}, ${count(list.length, 'category', 'categories')}` : undefined}
                action={
                    <M.Add type="button" aria-label="Add category" onClick={() => setSheet({ type: 'edit' })}>
                        <Icon name="plus" size={21} stroke={2.4} />
                        Add
                    </M.Add>
                }
            />
            <Body>
                {isLoadingError ? (
                    <LoadError onRetry={refetch} />
                ) : isLoading ? (
                    <Skeleton rows={4} />
                ) : (
                    <>
                        <PeopleTabs current="Categories" />
                        <S.List>
                            {list.map((c, i) => (
                                <li key={c.id}>
                                    <S.Open type="button" onClick={() => setSheet({ type: 'edit', category: c })}>
                                        <S.Badge $soft={c.soft} $color={c.color}>
                                            <Icon name={c.icon} size={26} />
                                        </S.Badge>
                                        <span className="text">
                                            <b>{c.plural}</b>
                                            <small>{count(c.total, 'person', 'people')}</small>
                                        </span>
                                    </S.Open>
                                    <S.Move type="button" aria-label={`Move ${c.plural} up`} disabled={i === 0} onClick={() => move(i, -1)}>
                                        <Icon name="up" size={20} />
                                    </S.Move>
                                    <S.Move type="button" aria-label={`Move ${c.plural} down`} disabled={i === list.length - 1} onClick={() => move(i, 1)}>
                                        <Icon name="down" size={20} />
                                    </S.Move>
                                </li>
                            ))}
                        </S.List>
                        <S.Note>The arrows set the order used everywhere.</S.Note>
                    </>
                )}
            </Body>

            {sheet?.type === 'edit' && (
                <CategorySheet
                    key={sheet.category?.id ?? 'new'}
                    // The colour is stored by name, not by the value it is drawn with.
                    category={sheet.category && { ...sheet.category, color: sheet.category.colorName }}
                    busy={saving}
                    onSave={submit}
                    onDelete={list.length > 1 ? askDelete : undefined}
                    onClose={close}
                />
            )}
            {sheet?.type === 'move' && (
                <MoveSheet
                    category={sheet.category}
                    others={list.filter((c) => c.id !== sheet.category.id)}
                    busy={removing}
                    onMove={(moveTo) => idle() && remove({ id: sheet.category.id, moveTo })}
                    onClose={close}
                />
            )}
        </Layout>
    )
}

export default CategoriesPage
