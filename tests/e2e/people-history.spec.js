import { test, expect, logIn, goTo, popup } from './fixtures.js'

const addButton = (page) => page.locator('button:text-is("Add")')
const familyInput = (page) => page.locator('input[placeholder="Family name..."]')
const memberInput = (page) => page.locator('input[placeholder="Member name..."]')
// The success popup closes by itself.
const popupGone = (page) => expect(popup(page)).toHaveCount(0)

test('members: validation, duplicates, errors and editing', async ({ page, db }) => {
    await logIn(page)
    await goTo(page, 'Members')
    await page.getByText('Ana Santos').waitFor()

    await page.click('text="Add Family"')
    await familyInput(page).fill('   ')
    await expect(addButton(page)).toBeDisabled()
    await familyInput(page).fill('  Lopez ')
    await addButton(page).click()
    await expect(page.locator('main span:text-is("Lopez")')).toBeVisible()
    expect(db.families.some((f) => f.family_name === 'Lopez')).toBe(true)
    await popupGone(page)

    await page.click('text="Add Family"')
    await familyInput(page).fill('santos')
    await addButton(page).click()
    await expect(popup(page)).toContainText('already exists')
    await page.click('.swal2-cancel')
    await popupGone(page)
    expect(db.families).toHaveLength(4)
    await page.click('button:text-is("Cancel")')

    db.delay = (method) => (method === 'POST' ? 500 : 0)
    await page.click('text="Add Member"')
    await page.selectOption('select >> nth=0', { label: 'Santos' })
    await memberInput(page).fill('Dup Kid')
    await addButton(page).dblclick()
    await expect(popup(page)).toContainText('Member Added')
    expect(db.members.filter((m) => m.name === 'Dup Kid')).toHaveLength(1)
    db.delay = () => 0
    await popupGone(page)

    db.fail = (method) => (method === 'POST' ? { status: 403, message: 'denied' } : null)
    await page.click('text="Add Member"')
    await page.selectOption('select >> nth=0', { label: 'Santos' })
    await memberInput(page).fill('Nope')
    await addButton(page).click()
    await expect(popup(page)).toContainText('denied')
    await page.click('.swal2-confirm')
    await expect(memberInput(page)).toHaveValue('Nope')
    await page.click('button:text-is("Cancel")')
    db.fail = () => null

    await page.locator('text="Ana Santos"').locator('xpath=../..').locator('button').first().click()
    await memberInput(page).fill(' Ana S. ')
    await page.click('text="Save"')
    await expect.poll(() => db.members.find((m) => m.id === 'm1').name).toBe('Ana S.')
})

test('families: no double add, and failures are shown', async ({ page, db }) => {
    await logIn(page)
    await goTo(page, 'Families')
    await page.getByText('Santos', { exact: true }).waitFor()

    db.delay = (method) => (method === 'POST' ? 600 : 0)
    await page.click('text="Add Family"')
    await familyInput(page).fill('Dbl')
    await page.keyboard.press('Enter')
    await page.waitForTimeout(60)
    await page.keyboard.press('Enter')
    await expect(popup(page)).toContainText('Family Added')
    expect(db.families.filter((f) => f.family_name === 'Dbl')).toHaveLength(1)
    db.delay = () => 0
    await popupGone(page)

    await page.locator('button[title="Edit family"]').first().click()
    await page.click('button:text-is("Save")')
    await expect(popup(page)).toContainText('Updated')
    await popupGone(page)

    db.fail = (method) => (method === 'DELETE' ? { status: 409, message: 'fk fail' } : null)
    await page.locator('button[title="Delete family"]').first().click()
    await page.click('text="Yes, delete"')
    await expect(popup(page)).toContainText('fk fail')
})

test('history: delete shows failures and removes the date', async ({ page, db }) => {
    await logIn(page)
    await goTo(page, 'History')
    const rows = page.locator('text=/^Total:/')
    await expect(rows).toHaveCount(7)

    db.fail = (method) => (method === 'DELETE' ? { message: 'nope' } : null)
    await page.locator('button[title="Delete session"]').first().click()
    await page.click('text="Yes, delete"')
    await expect(popup(page)).toContainText('nope')
    await page.click('.swal2-confirm')

    db.fail = () => null
    await page.locator('button[title="Delete session"]').first().click()
    await page.click('text="Yes, delete"')
    await expect(rows).toHaveCount(6)
})

for (const path of ['/dashboard', '/members', '/families', '/history', '/history/bad']) {
    test(`a load error on ${path} is not shown as empty data`, async ({ page, db }) => {
        await logIn(page)
        db.fail = (method) => (method === 'GET' ? {} : null)
        await page.goto(path)
        await expect(page.getByText('Could not load')).toBeVisible({ timeout: 20_000 })
        await expect(page.getByText(/No families found|Walang nahanap/)).toHaveCount(0)
        if (path === '/history/bad') return
        db.fail = () => null
        await page.click('text="Try again"')
        await expect(page.getByText('Could not load')).toHaveCount(0)
    })
}
