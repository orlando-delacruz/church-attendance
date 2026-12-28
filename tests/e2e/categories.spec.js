// The user's own categories, such as Juniors.
import { readFile } from 'node:fs/promises'
import { test, expect, createFullDb, day, logIn, goTo, popup } from './fixtures.js'
import { audit } from './audit.js'
import { applyAll } from '../../src/lib/offline/apply.js'

test.use({ db: async ({}, use) => { await use(createFullDb()) } }) // eslint-disable-line no-empty-pattern

const sheet = (page) => page.getByRole('dialog')
const save = (page) => sheet(page).getByRole('button', { name: 'Save' }).click()
const field = (page, name) => page.getByRole('textbox', { name, exact: true })
const names = (page) => page.getByRole('main').or(page.locator('body')).locator('li b')
const stored = (db) => [...db.categories].sort((a, b) => a.sort - b.sort).map((c) => c.plural)
const categoryOf = (db, id) => db.members.find((m) => m.id === id).category

async function popupDone(page) {
    await expect(popup(page)).toBeVisible({ timeout: 15_000 })
    await expect(page.locator('.swal2-container')).toHaveCount(0)
}

async function openCategories(page) {
    await logIn(page)
    await goTo(page, 'People')
    await page.getByRole('link', { name: 'Categories' }).click()
    await expect(page.getByRole('button', { name: 'Move Adults up' })).toBeVisible()
}

async function addJuniors(page) {
    await page.getByRole('button', { name: 'Add category' }).click()
    await field(page, 'Name').fill('Junior')
    await expect(field(page, 'Name for many')).toHaveValue('Juniors')
    await save(page)
    await popupDone(page)
}

test('a category can be added, moved up, used and deleted by moving its people', async ({ page, db, errors }) => {
    await openCategories(page)
    await addJuniors(page)
    expect(stored(db)).toEqual(['Adults', 'Youth', 'Children', 'Juniors'])

    await page.getByRole('button', { name: 'Move Juniors up' }).click()
    await popupDone(page)
    expect(stored(db)).toEqual(['Adults', 'Youth', 'Juniors', 'Children'])
    await expect(names(page)).toHaveText(['Adults', 'Youth', 'Juniors', 'Children'])
    const junior = db.categories.find((c) => c.name === 'Junior')

    // Give it to a person, and see it in the filters.
    await goTo(page, 'People')
    await page.getByRole('button', { name: 'Edit Ben Santos' }).click()
    await sheet(page).getByRole('button', { name: 'Junior' }).click()
    await save(page)
    await popupDone(page)
    expect(categoryOf(db, 'm2')).toBe(junior.id)
    await page.getByRole('button', { name: 'Juniors' }).click()
    await expect(page.getByText('Ben Santos')).toBeVisible()
    await expect(page.getByText('Ana Santos')).toHaveCount(0)

    // Home counts today's attendance with four categories.
    await goTo(page, 'Home')
    await expect(page.getByRole('region', { name: 'Today' }).last()).toContainText('1Juniors')

    await page.goto('/categories')
    await page.getByRole('button', { name: /^Juniors/ }).click()
    await sheet(page).getByRole('button', { name: 'Delete this category' }).click()
    await expect(sheet(page)).toContainText('1 person in it')
    await sheet(page).getByRole('radiogroup').getByText('Youth').click()
    await sheet(page).getByRole('button', { name: 'Move 1 person and delete' }).click()
    await popupDone(page)
    expect(categoryOf(db, 'm2')).toBe('Youth')
    expect(stored(db)).toEqual(['Adults', 'Youth', 'Children'])
    expect(errors).toEqual([])
})

test('names are checked, empty ones delete at once, and the last one stays', async ({ page, db }) => {
    await openCategories(page)
    await page.getByRole('button', { name: 'Add category' }).click()
    await field(page, 'Name').fill('adult')
    await field(page, 'Name for many').fill('Grown ups')
    await save(page)
    await expect(popup(page)).toContainText('Category name already exists')
    await page.getByRole('button', { name: 'Cancel' }).click()
    await sheet(page).getByRole('button', { name: 'Close' }).click()

    await addJuniors(page)
    await page.getByRole('button', { name: /^Juniors/ }).click()
    await sheet(page).getByRole('button', { name: 'Delete this category' }).click()
    await page.getByRole('button', { name: 'Yes, delete' }).click()
    await popupDone(page)
    expect(db.categories).toHaveLength(3)

    db.categories = db.categories.slice(0, 1)
    db.members.forEach((m) => (m.category = 'Adult'))
    await page.reload()
    await expect(names(page)).toHaveText(['Adults'])
    await page.getByRole('button', { name: /^Adults/ }).click()
    await expect(sheet(page).getByRole('button', { name: 'Delete this category' })).toHaveCount(0)
})

test('the PDF has a column for each category', async ({ page, db }) => {
    db.categories.push({ id: 'j', name: 'Junior', plural: 'Juniors', color: 'green', icon: 'star', sort: 4 })
    db.members.find((m) => m.id === 'm2').category = 'j'
    await logIn(page)
    await page.goto(`/history/${day(-21)}`)
    const download = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Export PDF' }).click()
    const pdf = await readFile(await (await download).path(), 'latin1')
    expect(pdf).toContain('(Juniors)')
    expect(pdf).toContain('(Junior)')
    expect(pdf).toContain('(Child)')
})

test('category work done offline reaches the server in order', async ({ page, context, db }) => {
    await openCategories(page)
    await context.setOffline(true)
    db.fail = () => ({ abort: true })

    await addJuniors(page)
    await page.getByRole('button', { name: 'Move Juniors up' }).click()
    await popupDone(page)
    await page.getByRole('button', { name: /^Children/ }).click()
    await sheet(page).getByRole('button', { name: 'Delete this category' }).click()
    await sheet(page).getByRole('radiogroup').getByText('Juniors').click()
    await sheet(page).getByRole('button', { name: /and delete/ }).click()
    await popupDone(page)

    db.fail = () => null
    await context.setOffline(false)
    await expect.poll(() => stored(db)).toEqual(['Adults', 'Youth', 'Juniors'])
    const junior = db.categories.find((c) => c.name === 'Junior')
    expect([categoryOf(db, 'm3'), categoryOf(db, 'm6')]).toEqual([junior.id, junior.id])
})

test('a copy stored by the old release starts with the three categories', async () => {
    const old = { families: [], members: [], sessions: [] }
    expect(applyAll(old, []).categories.map((c) => c.id)).toEqual(['Adult', 'Youth', 'Children'])
})

for (const width of [360, 1280]) {
    test(`category screens with five categories are usable at ${width}px`, async ({ page, db, errors }) => {
        db.categories.push(
            { id: 'j', name: 'Junior', plural: 'Juniors', color: 'green', icon: 'star', sort: 4 },
            { id: 'e', name: 'Earliteen', plural: 'Earliteens', color: 'orange', icon: 'sun', sort: 5 },
        )
        await page.setViewportSize({ width, height: 844 })
        await logIn(page)
        const check = async () => {
            await expect(page.getByRole('status', { name: 'Loading' })).toHaveCount(0)
            expect(await page.evaluate(audit)).toEqual([])
            if (process.env.OUT) await page.screenshot({ path: `${process.env.OUT}/cat-${width}-${++shot}.png` })
        }
        let shot = 0
        for (const path of ['/categories', '/members', '/dashboard', `/history/${day(-7)}`]) {
            await page.goto(path)
            await expect(page.locator('h1')).toBeVisible()
            await check()
        }
        await page.goto('/categories')
        await page.getByRole('button', { name: /^Juniors/ }).click()
        await check()
        expect(errors).toEqual([])
    })
}
