// Every screen, on phone to desktop widths: fits, readable, big enough to tap, and named.
import { test, expect, createFullDb, logIn, goTo, person, saveButton, day } from './fixtures.js'
import { audit } from './audit.js'

test.use({ db: async ({}, use) => { await use(createFullDb()) } }) // eslint-disable-line no-empty-pattern

const SCREENS = ['/dashboard', '/attendance/take', '/members', '/groups', '/categories', '/history', `/history/${day(-7)}`, '/account']
const SHOTS = process.env.SHOTS

for (const width of [360, 390, 768, 1280]) {
    test(`screens are usable at ${width}px`, async ({ page, errors }) => {
        await page.setViewportSize({ width, height: 844 })
        const found = {}
        const check = async (name) => {
            const problems = await page.evaluate(audit)
            if (problems.length) found[name] = problems
            if (SHOTS) await page.screenshot({ path: `${SHOTS}/${width}${name.replaceAll('/', '_')}.png` })
        }
        await page.goto('/login')
        await check('/login')
        await logIn(page)
        for (const path of SCREENS) {
            await page.goto(path)
            await expect(page.getByRole('status', { name: 'Loading' })).toHaveCount(0)
            await expect(page.locator('h1')).toBeVisible()
            await check(path)
        }
        expect(found).toEqual({})
        expect(errors).toEqual([])
    })
}

test('attendance can be taken with the keyboard only', async ({ page, db }) => {
    db.attendance_sessions = []
    db.attendance_records = []
    const tabTo = async (target) => {
        for (let i = 0; i < 60; i++) {
            if (await target.evaluate((el) => el === document.activeElement)) return
            await page.keyboard.press('Tab')
        }
        throw new Error('not reachable with Tab')
    }

    await page.goto('/login')
    await tabTo(page.getByLabel('Email'))
    await page.keyboard.type('leader@example.test')
    await tabTo(page.getByLabel('Password', { exact: true }))
    await page.keyboard.type('good-pass')
    await page.keyboard.press('Enter')
    await page.waitForURL('**/dashboard')

    await tabTo(page.getByRole('button', { name: 'Take attendance' }))
    await page.keyboard.press('Enter')
    await expect(person(page, 'Ana Santos')).toBeAttached()
    await tabTo(person(page, 'Ana Santos'))
    await page.keyboard.press('Space')
    await tabTo(saveButton(page))
    await page.keyboard.press('Enter')
    await expect(page.getByRole('heading', { name: 'Saved!' })).toBeFocused()
    await tabTo(page.getByRole('button', { name: 'Done' }))
    await page.keyboard.press('Enter')
    await expect(page.getByRole('heading', { name: 'Today is done' })).toBeVisible()
    await goTo(page, 'History')
    await expect(page.getByText('1 person came')).toBeVisible()
})

test('offline, waiting and refused states are readable on a small phone', async ({ page, db }) => {
    await page.setViewportSize({ width: 360, height: 740 })
    await logIn(page)
    await page.getByRole('region', { name: 'Today' }).first().waitFor()
    db.fail = () => ({ abort: true })
    await goTo(page, 'Attendance')
    await saveButton(page).click()
    await expect(page.getByRole('heading', { name: 'Saved!' })).toBeVisible()
    expect(await page.evaluate(audit)).toEqual([])
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/offline_saved.png` })
    await page.getByRole('button', { name: 'Done' }).click()
    await expect(page.getByRole('status')).toContainText('waiting')
    expect(await page.evaluate(audit)).toEqual([])
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/offline_home.png` })

    db.fail = (method, table) => (table === 'save_attendance' ? { status: 400, message: 'refused by the server' } : null)
    await page.evaluate(() => window.dispatchEvent(new Event('online')))
    await expect(page.getByRole('status')).toContainText('could not be saved')
    await goTo(page, 'Account')
    await expect(page.getByText('Not accepted: refused by the server')).toBeVisible()
    expect(await page.evaluate(audit)).toEqual([])
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/offline_account.png`, fullPage: true })
})
