import { test, expect, logIn, goTo } from './fixtures.js'

// What Android Chrome sends when the app can be installed.
const offerInstall = (page) =>
    page.evaluate(() => {
        const event = new Event('beforeinstallprompt', { cancelable: true })
        event.prompt = () => { window.prompted = true }
        event.userChoice = Promise.resolve({ outcome: 'accepted' })
        window.dispatchEvent(event)
    })

test('account shows the email and the help steps', async ({ page }) => {
    await logIn(page)
    await goTo(page, 'Account')
    await expect(page.getByText('leader@example.test')).toBeVisible()
    await expect(page.getByRole('button', { name: /Install the app/ })).toHaveCount(0)
    await page.getByRole('button', { name: /How to use/ }).click()
    await expect(page.getByRole('dialog')).toContainText('3. Tap Save attendance')
    await page.getByRole('button', { name: 'Got it' }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('install is offered when the phone allows it, but never over Save', async ({ page }) => {
    await logIn(page)
    await offerInstall(page)
    const banner = page.getByRole('complementary', { name: 'Install the app' })
    await expect(banner).toBeVisible()
    await goTo(page, 'Attendance')
    await expect(banner).toHaveCount(0)
    await goTo(page, 'Account')
    await page.getByRole('button', { name: /Put it on your home screen/ }).click()
    expect(await page.evaluate(() => window.prompted)).toBe(true)
    await expect(banner).toHaveCount(0)
})

test.describe('on an iPhone', () => {
    test.use({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15' })

    test('install shows written steps', async ({ page }) => {
        await logIn(page)
        await goTo(page, 'Account')
        await page.getByRole('button', { name: /Install the app/ }).click()
        await expect(page.getByRole('dialog')).toContainText('Add to Home Screen')
    })
})
