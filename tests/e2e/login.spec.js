import { test, expect, logIn } from './fixtures.js'

test('pages require a login', async ({ page }) => {
    for (const path of ['/', '/dashboard', '/attendance/take', '/members', '/families', '/history', '/history/s1']) {
        await page.goto(path)
        await expect(page).toHaveURL(/\/login$/)
    }
})

test('wrong password shows an error and keeps the email', async ({ page }) => {
    await page.goto('/login')
    await page.fill('#email', 'leader@example.test')
    await page.fill('#password', 'bad')
    await page.click('button[type=submit]')
    await expect(page.getByText('Invalid login credentials')).toBeVisible()
    await expect(page.locator('#email')).toHaveValue('leader@example.test')
})

test('logout signs out this device only', async ({ page, db }) => {
    await logIn(page)
    await page.click('text="Logout"')
    await expect(page).toHaveURL(/\/login$/)
    expect(db.log.filter((l) => l.includes('logout'))).toEqual(['POST logout?scope=local'])
})
