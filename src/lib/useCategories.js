import { useQuery } from '@tanstack/react-query'
import { getCategories } from '../services/categoriesService'
import { DEFAULT_CATEGORIES, styled } from './categories'

// list: the categories in the user's order, ready to draw. of(id): one person's category.
export function useCategories() {
    const { data = DEFAULT_CATEGORIES } = useQuery({ queryKey: ['categories'], queryFn: getCategories })
    const list = data.map(styled)
    return { list, of: (id) => list.find((c) => c.id === id) ?? list[0] }
}
