// The computer layout: a family list beside a table of people.
import { test, expect, logIn, goTo, popup } from './fixtures.js'

const list = (page) => page.getByRole('navigation', { name: 'Families' })
const rows = (page) => page.locator('tbody tr')

async function open(page) {
    await logIn(page)
    await goTo(page, 'People')
    await page.getByText('Ana Santos').waitFor()
}

test('choosing a family shows its people, and both can be edited', async ({ page, db }) => {
    await open(page)
    await expect(list(page).getByRole('button')).toHaveText(['All families6', 'Cruz1', 'Reyes2', 'Santos3'])
    await expect(rows(page)).toHaveCount(6)

    await list(page).getByRole('button', { name: /Santos/ }).click()
    await expect(page.getByRole('heading', { name: 'Santos' })).toBeVisible()
    await expect(rows(page)).toHaveCount(3)

    await page.getByRole('button', { name: 'Edit Ben Santos' }).click()
    await page.getByLabel('Name', { exact: true }).fill('Benjie Santos')
    await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click()
    await expect(popup(page)).toContainText('Updated')
    await expect(rows(page).filter({ hasText: 'Benjie Santos' })).toHaveCount(1)
    await expect(popup(page)).toHaveCount(0)

    await page.getByRole('button', { name: 'Edit Santos family' }).click()
    await page.getByLabel('Family name').fill('Santos Family')
    await page.getByRole('dialog').getByRole('button', { name: 'Save' }).click()
    await expect(page.getByRole('heading', { name: 'Santos Family' })).toBeVisible()
    expect(db.families.find((f) => f.id === 'f1').family_name).toBe('Santos Family')
})

test('search and filters narrow the list and the table', async ({ page, db }) => {
    db.families.push({ id: 'f9', family_name: 'Lopez' })
    await open(page)
    await list(page).getByRole('button', { name: /Lopez/ }).click()
    await expect(page.getByText('No one in this family yet.')).toBeVisible()

    // The chosen family is hidden by the search, so the matches are listed.
    await page.getByLabel('Search a name').fill('ella')
    await expect(list(page).getByRole('button')).toHaveText(['All families1', 'Reyes1'])
    await expect(rows(page)).toHaveText([/Ella Reyes.*Reyes.*Youth/])

    await page.getByLabel('Search a name').fill('nobody')
    await expect(page.getByText('No one found.')).toBeVisible()
})

test('a narrow screen keeps the family cards', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await open(page)
    await expect(page.locator('table')).toHaveCount(0)
    await expect(page.getByRole('region', { name: 'Santos family' })).toBeVisible()
    await page.setViewportSize({ width: 1280, height: 850 })
    await expect(page.locator('table')).toBeVisible()
})
