import { test, expect, logIn, logOut, goTo } from './fixtures.js'

test('pages require a login', async ({ page }) => {
    for (const path of ['/', '/dashboard', '/attendance/take', '/members', '/families', '/history', '/history/s1', '/account']) {
        await page.goto(path)
        await expect(page).toHaveURL(/\/login$/)
    }
})

test('wrong password shows an error and keeps the email', async ({ page }) => {
    await page.goto('/login')
    await page.getByLabel('Email').fill('leader@example.test')
    await page.getByLabel('Password', { exact: true }).fill('bad')
    await page.click('button[type=submit]')
    await expect(page.getByText('Wrong email or password. Please try again.')).toBeVisible()
    await expect(page.getByLabel('Email')).toHaveValue('leader@example.test')
})

test('logout asks first, and staying keeps you signed in', async ({ page, db }) => {
    await logIn(page)
    await goTo(page, 'Account')
    await page.getByRole('button', { name: /Log out/ }).click()
    await expect(page.getByRole('dialog', { name: 'Log out?' })).toBeVisible()
    await page.getByRole('button', { name: 'Stay logged in' }).click()
    await expect(page).toHaveURL(/\/account$/)
    expect(db.log.filter((l) => l.includes('logout'))).toEqual([])
})

test('logout signs out this device only', async ({ page, db }) => {
    await logIn(page)
    await logOut(page)
    await expect(page).toHaveURL(/\/login$/)
    expect(db.log.filter((l) => l.includes('logout'))).toEqual(['POST logout?scope=local'])
})
