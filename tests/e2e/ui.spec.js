// The shared pieces, by touch and by keyboard.
import { createServer } from 'vite'
import { API, test, expect } from './fixtures.js'

test.describe.configure({ mode: 'serial' })
test.use({ viewport: { width: 360, height: 740 } })

let server
const PAGE = 'http://127.0.0.1:4331/tests/ui/gallery.html'

test.beforeAll(async () => {
    // The pieces read categories through the data code, which needs an address; it is never called here.
    Object.assign(process.env, { VITE_SUPABASE_URL: API, VITE_SUPABASE_ANON_KEY: 'test-key' })
    server = await createServer({ server: { port: 4331, strictPort: true, host: '127.0.0.1' } })
    await server.listen()
})
test.afterAll(async () => { await server.close() })

test('fields, chips and retry work', async ({ page, errors }) => {
    await page.goto(PAGE)
    const password = page.getByLabel('Password', { exact: true })
    await password.fill('secret')
    await page.getByRole('button', { name: 'Show password' }).click()
    await expect(password).toHaveAttribute('type', 'text')
    await page.getByRole('button', { name: 'Hide password' }).click()
    await expect(password).toHaveAttribute('type', 'password')

    const youth = page.getByRole('button', { name: 'Youth' })
    await youth.focus()
    await page.keyboard.press('Enter')
    await expect(youth).toHaveAttribute('aria-pressed', 'true')

    await page.getByRole('button', { name: 'Try again' }).click()
    await expect(page.getByText('Result: retried')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0)
    expect(errors).toEqual([])
})

test('the bottom sheet keeps focus, closes with Escape and gives focus back', async ({ page }) => {
    await page.goto(PAGE)
    const opener = page.getByRole('button', { name: 'Open sheet' })
    await opener.focus()
    await page.keyboard.press('Enter')
    const sheet = page.getByRole('dialog', { name: 'Add a person' })
    await expect(sheet).toBeVisible()

    for (let i = 0; i < 9; i++) {
        await page.keyboard.press('Tab')
        // The browser's own toolbar (body) is a normal stop; the page behind is not.
        expect(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement.closest('dialog'))).toBe(true)
    }

    await page.keyboard.press('Escape')
    await expect(sheet).toHaveCount(0)
    await expect(opener).toBeFocused()
})

test('questions and errors appear above an open sheet and can be answered', async ({ page }) => {
    await page.goto(PAGE)
    await page.getByRole('button', { name: 'Open sheet' }).click()
    await page.getByRole('button', { name: 'Delete', exact: true }).click()
    await page.getByRole('button', { name: 'Yes, delete' }).last().click()
    await expect(page.getByText('Result: deleted')).toBeVisible()

    await page.getByRole('button', { name: 'Fail' }).click()
    await expect(page.getByText('could not save')).toBeVisible()
    await page.getByRole('button', { name: 'OK' }).click()
    await expect(page.getByRole('dialog', { name: 'Add a person' })).toBeVisible()
})
