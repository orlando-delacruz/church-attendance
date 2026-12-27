// Staying logged in when there is no internet.
import { test, expect, logIn, goTo } from './fixtures.js'

// The login has run out, as it does after about an hour.
const expireLogin = (page) =>
    page.evaluate(() => {
        const key = Object.keys(localStorage).find((k) => k.startsWith('sb-') && k.endsWith('-auth-token'))
        const session = JSON.parse(localStorage.getItem(key))
        localStorage.setItem(key, JSON.stringify({ ...session, expires_at: 1 }))
    })

test('an old login with no internet opens with the names, at once', async ({ page, db }) => {
    await logIn(page)
    await page.getByRole('region', { name: /Last/ }).waitFor()
    await expireLogin(page)
    db.fail = () => ({ abort: true })
    await page.goto('/members')
    await expect(page.getByText('Ana Santos')).toBeVisible({ timeout: 5000 })
    await expect(page).toHaveURL(/\/members$/)
})

test('a login the server rejects goes back to the login page', async ({ page, db }) => {
    await logIn(page)
    await expireLogin(page)
    db.fail = (method, table) => (table === 'token' ? { status: 400, message: 'Invalid Refresh Token' } : null)
    await page.reload()
    await expect(page).toHaveURL(/\/login$/)
    await expect(page.getByRole('button', { name: 'Log in' })).toBeVisible()
})

test('logging out needs internet, so you are not locked out', async ({ page, context }) => {
    await logIn(page)
    await goTo(page, 'Account')
    await context.setOffline(true)
    await page.getByRole('button', { name: /Log out/ }).click()
    await page.getByRole('button', { name: 'Yes, log out' }).click()
    await expect(page.getByText('Logging out needs internet')).toBeVisible()
    await expect(page).toHaveURL(/\/account$/)
})

test('logging in returns to the page that was asked for', async ({ page }) => {
    await page.goto('/history')
    await expect(page).toHaveURL(/\/login$/)
    await page.getByLabel('Email').fill('leader@example.test')
    await page.getByLabel('Password', { exact: true }).fill('good-pass')
    await page.getByRole('button', { name: 'Log in' }).click()
    await expect(page).toHaveURL(/\/history$/)
})
