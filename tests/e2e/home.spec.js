import { test, expect, createFullDb, logIn } from './fixtures.js'

const last = (page) => page.getByRole('region', { name: /Last/ })

test('asks who is here and shows the last totals by group', async ({ page }) => {
    await logIn(page)
    await expect(page.getByRole('heading', { name: 'Who is here today?' })).toBeVisible()
    // s1, a week ago, has Ana (adult) and Ben (youth).
    await expect(last(page)).toContainText('2people came')
    await expect(last(page)).toContainText('1Adults')
    await expect(last(page)).toContainText('1Youth')
    await expect(last(page)).toContainText('0Children')
    await page.getByRole('button', { name: 'Take attendance' }).click()
    await expect(page).toHaveURL(/\/attendance\/take$/)
})

test('a session with no records is not shown as done', async ({ page, db }) => {
    db.attendance_sessions.push({ id: 'empty', date: new Date().toLocaleDateString('en-CA') })
    await logIn(page)
    await expect(page.getByRole('heading', { name: 'Who is here today?' })).toBeVisible()
})

test.describe('after saving today', () => {
    test.use({ db: async ({}, use) => { await use(createFullDb()) } }) // eslint-disable-line no-empty-pattern

    test('says today is done', async ({ page }) => {
        await logIn(page)
        await expect(page.getByRole('heading', { name: 'Today is done' })).toBeVisible()
        await expect(page.getByRole('region', { name: 'Today' }).last()).toContainText('6people came')
    })
})
