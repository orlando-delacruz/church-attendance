// Categories (Adult, Youth, ...) are the user's own list. The database keeps the color and icon by name.
// Plain data, so the offline code and tests can use it too.
export const COLORS = {
    teal: { label: 'Teal', color: '#0B6E7F', soft: '#DCF0F3' },
    purple: { label: 'Purple', color: '#5546C2', soft: '#E9E6FB' },
    green: { label: 'Green', color: '#2C6E2F', soft: '#E2F2E2' },
    pink: { label: 'Pink', color: '#B8325F', soft: '#FCE4EC' },
    orange: { label: 'Orange', color: '#8F4700', soft: '#FFEBD6' },
    blue: { label: 'Blue', color: '#1D4E9E', soft: '#E1EBFA' },
}

export const ICONS = ['adult', 'youth', 'child', 'star', 'heart', 'sun', 'book']

// What the database starts with, and what a copy stored by an older release means.
export const DEFAULT_CATEGORIES = [
    { id: 'Adult', name: 'Adult', plural: 'Adults', color: 'teal', icon: 'adult', sort: 1 },
    { id: 'Youth', name: 'Youth', plural: 'Youth', color: 'purple', icon: 'youth', sort: 2 },
    { id: 'Children', name: 'Child', plural: 'Children', color: 'pink', icon: 'child', sort: 3 },
]

export const inOrder = (categories) =>
    [...categories].sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name))

// A category with the real colors to draw it.
export const styled = (category) => {
    const { color, soft } = COLORS[category.color] ?? COLORS.teal
    return { ...category, colorName: category.color, color, soft }
}
