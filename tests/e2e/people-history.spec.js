import { test, expect, logIn, goTo, popup } from './fixtures.js'

// These use the family cards, shown below 900px. people-desktop.spec.js covers the table.
test.use({ viewport: { width: 820, height: 900 } })

// The success popup closes by itself.
const popupGone = (page) => expect(popup(page)).toHaveCount(0)
const sheet = (page) => page.getByRole('dialog')
const save = (page) => sheet(page).getByRole('button', { name: 'Save' })
const card = (page, name) => page.getByRole('region', { name: `${name} family` })

async function openPeople(page) {
    await logIn(page)
    await goTo(page, 'People')
    await page.getByText('Ana Santos').waitFor()
}

async function add(page, what) {
    await page.getByRole('button', { name: 'Add', exact: true }).click()
    await sheet(page).getByRole('button', { name: new RegExp(what) }).click()
}

test('people: validation, duplicates, errors and editing', async ({ page, db }) => {
    await openPeople(page)

    await add(page, 'A family')
    await page.getByLabel('Family name').fill('   ')
    await expect(save(page)).toBeDisabled()
    await page.getByLabel('Family name').fill('  Lopez ')
    await page.keyboard.press('Enter')
    await expect(card(page, 'Lopez')).toContainText('No one in this family yet.')
    expect(db.families.some((f) => f.family_name === 'Lopez')).toBe(true)
    await popupGone(page)

    await add(page, 'A family')
    await page.getByLabel('Family name').fill('santos')
    await save(page).click()
    await expect(popup(page)).toContainText('already exists')
    // Escape answers the question and leaves the form open.
    await page.keyboard.press('Escape')
    await popupGone(page)
    await expect(sheet(page)).toBeVisible()
    expect(db.families).toHaveLength(4)
    await page.keyboard.press('Escape')
    await expect(sheet(page)).toHaveCount(0)

    db.delay = (method) => (method === 'POST' ? 500 : 0)
    await add(page, 'A person')
    await page.getByLabel('Name', { exact: true }).fill('Dup Kid')
    await page.getByLabel('Family', { exact: true }).selectOption({ label: 'Santos' })
    await sheet(page).getByRole('button', { name: 'Child' }).click()
    await save(page).dblclick()
    await expect(popup(page)).toContainText('Member Added')
    expect(db.members.filter((m) => m.name === 'Dup Kid')).toEqual([
        expect.objectContaining({ family_id: 'f1', category: 'Children' }),
    ])
    db.delay = () => 0
    await popupGone(page)

    db.fail = (method) => (method === 'POST' ? { status: 403, message: 'denied' } : null)
    await add(page, 'A person')
    await page.getByLabel('Name', { exact: true }).fill('Nope')
    await page.getByLabel('Family', { exact: true }).selectOption({ label: 'Santos' })
    await save(page).click()
    await expect(popup(page)).toContainText('denied')
    await page.click('.swal2-confirm')
    await expect(page.getByLabel('Name', { exact: true })).toHaveValue('Nope')
    await page.getByRole('button', { name: 'Close' }).click()
    db.fail = () => null

    await page.getByRole('button', { name: /Ana Santos/ }).click()
    await page.getByLabel('Name', { exact: true }).fill(' Ana S. ')
    await page.getByLabel('Family', { exact: true }).selectOption({ label: 'Reyes' })
    await save(page).click()
    await expect(card(page, 'Reyes')).toContainText('Ana S.')
    expect(db.members.find((m) => m.id === 'm1')).toMatchObject({ name: 'Ana S.', family_id: 'f2' })
})

test('people: delete asks first, and keeping changes nothing', async ({ page, db }) => {
    await openPeople(page)
    await page.getByRole('button', { name: /Ben Santos/ }).click()
    await page.getByRole('button', { name: 'Delete this person' }).click()
    await page.getByRole('button', { name: 'No, keep' }).click()
    expect(db.members).toHaveLength(6)
    await page.getByRole('button', { name: 'Delete this person' }).click()
    await page.getByRole('button', { name: 'Yes, delete' }).click()
    await expect(page.getByText('Ben Santos')).toHaveCount(0)
    expect(db.members).toHaveLength(5)
})

test('families: no double add, rename, and failures are shown', async ({ page, db }) => {
    await openPeople(page)

    db.delay = (method) => (method === 'POST' ? 600 : 0)
    await add(page, 'A family')
    await page.getByLabel('Family name').fill('Dbl')
    await page.keyboard.press('Enter')
    await page.waitForTimeout(60)
    await page.keyboard.press('Enter')
    await expect(popup(page)).toContainText('Family Added')
    expect(db.families.filter((f) => f.family_name === 'Dbl')).toHaveLength(1)
    db.delay = () => 0
    await popupGone(page)

    await page.getByRole('button', { name: 'Edit Cruz family' }).click()
    await save(page).click()
    await expect(popup(page)).toContainText('Updated')
    await popupGone(page)

    db.fail = (method) => (method === 'DELETE' ? { status: 409, message: 'fk fail' } : null)
    await page.getByRole('button', { name: 'Edit Cruz family' }).click()
    await page.getByRole('button', { name: 'Delete this family' }).click()
    await page.getByRole('button', { name: 'Yes, delete' }).click()
    await expect(popup(page)).toContainText('fk fail')
})

test('search finds a person or a family, and /families still works', async ({ page }) => {
    await logIn(page)
    await page.goto('/families')
    await expect(page).toHaveURL(/\/members$/)
    await page.getByLabel('Search a name').fill('reyes')
    await expect(page.getByRole('region')).toHaveCount(1)
    await expect(card(page, 'Reyes')).toContainText('Ella Reyes')
    await page.getByLabel('Search a name').fill('')
    await page.getByRole('button', { name: 'Children' }).click()
    await expect(page.getByText('Cara Santos')).toBeVisible()
    await expect(page.getByText('Ana Santos')).toHaveCount(0)
})

const dates = (page) => page.locator('main a[href^="/history/"]')

async function openHistory(page) {
    await logIn(page)
    await goTo(page, 'History')
    await expect(dates(page)).toHaveCount(7)
}

test('history: open a date, edit it, and delete it', async ({ page, db }) => {
    await openHistory(page)
    await expect(page.getByText('Last 7 saved dates')).toBeVisible()

    await dates(page).first().click()
    await expect(page.getByText('Ana Santos')).toBeVisible()
    await expect(page.getByText('Dan Reyes')).toHaveCount(0)

    await page.getByRole('button', { name: 'Edit', exact: true }).click()
    await expect(page).toHaveURL(/\/attendance\/take\?date=/)
    await expect(page.getByTestId('present-count')).toHaveText('2')
    await page.goBack()

    db.fail = (method) => (method === 'DELETE' ? { status: 403, message: 'nope' } : null)
    await page.getByRole('button', { name: 'Delete' }).click()
    await page.getByRole('button', { name: 'Yes, delete' }).click()
    await expect(popup(page)).toContainText('nope')
    await page.click('.swal2-confirm')

    db.fail = () => null
    await page.getByRole('button', { name: 'Delete' }).click()
    await page.getByRole('button', { name: 'Yes, delete' }).click()
    await expect(page).toHaveURL(/\/history$/)
    await expect(dates(page)).toHaveCount(6)

    await goTo(page, 'Home')
    await expect(page.getByRole('region', { name: /Last/ })).toContainText('3people came')
})

test('history: says when nothing is saved yet', async ({ page, db }) => {
    db.attendance_sessions = []
    await logIn(page)
    await goTo(page, 'History')
    await expect(page.getByText('Nothing here yet')).toBeVisible()
})

for (const path of ['/dashboard', '/members', '/history', '/history/2026-01-03']) {
    test(`a failed first load on ${path} is not shown as empty data`, async ({ page, db }) => {
        db.fail = (method) => (method === 'GET' ? {} : null)
        await logIn(page)
        await page.goto(path)
        await expect(page.getByText('Could not load')).toBeVisible({ timeout: 20_000 })
        await expect(page.getByText(/No one yet|Nothing here yet|No one found/)).toHaveCount(0)
        if (path === '/history/2026-01-03') return
        db.fail = () => null
        await page.getByRole('button', { name: 'Try again' }).click()
        await expect(page.getByText('Could not load')).toHaveCount(0)
    })
}
