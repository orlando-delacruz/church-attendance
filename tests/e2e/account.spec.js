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

const popupDialog = (page) => page.getByRole('dialog', { name: 'Install the app' })

test('a popup asks to install, again after logging in, but never over Save', async ({ page }) => {
    await page.goto('/login')
    await offerInstall(page)
    await popupDialog(page).getByRole('button', { name: 'Later' }).click()
    await expect(popupDialog(page)).toHaveCount(0)

    await page.getByLabel('Email').fill('leader@example.test')
    await page.getByLabel('Password', { exact: true }).fill('good-pass')
    await page.getByRole('button', { name: 'Log in' }).click()
    await expect(popupDialog(page)).toBeVisible()
    await page.keyboard.press('Escape')

    await goTo(page, 'Attendance')
    await expect(popupDialog(page)).toHaveCount(0)
    await goTo(page, 'Account')
    await expect(popupDialog(page)).toHaveCount(0)
    await page.getByRole('button', { name: /Put it on your home screen/ }).click()
    expect(await page.evaluate(() => window.prompted)).toBe(true)
})

test('installing from the popup opens the phone\'s install question', async ({ page }) => {
    await logIn(page)
    await offerInstall(page)
    await popupDialog(page).getByRole('button', { name: 'Install' }).click()
    expect(await page.evaluate(() => window.prompted)).toBe(true)
    await expect(popupDialog(page)).toHaveCount(0)
})

test.describe('on an iPhone', () => {
    test.use({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15' })

    test('the popup gives written steps, and Account still has them', async ({ page }) => {
        await page.goto('/login')
        await expect(popupDialog(page)).toContainText('Add to Home Screen')
        await page.getByRole('button', { name: 'Got it' }).click()
        await page.getByLabel('Email').fill('leader@example.test')
        await page.getByLabel('Password', { exact: true }).fill('good-pass')
        await page.getByRole('button', { name: 'Log in' }).click()
        await page.getByRole('button', { name: 'Got it' }).click()
        await goTo(page, 'Account')
        await page.getByRole('button', { name: /Install the app/ }).click()
        await expect(page.getByRole('dialog', { name: 'Install on iPhone' })).toContainText('Add to Home Screen')
    })
})
