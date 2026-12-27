// Every screen, on phone to desktop widths: fits, readable, big enough to tap, and named.
import { test, expect, createFullDb, logIn, goTo, person, saveButton, day } from './fixtures.js'

test.use({ db: async ({}, use) => { await use(createFullDb()) } }) // eslint-disable-line no-empty-pattern

const SCREENS = ['/dashboard', '/attendance/take', '/members', '/history', `/history/${day(-7)}`, '/account']
const SHOTS = process.env.SHOTS

function audit() {
    const problems = []
    const visible = (el) => {
        const box = el.getBoundingClientRect()
        const style = getComputedStyle(el)
        return box.width > 1 && box.height > 1 && style.visibility !== 'hidden' && style.opacity !== '0'
    }
    if (document.documentElement.scrollWidth > innerWidth) problems.push('wider than the screen')

    for (const el of document.querySelectorAll('button, a, input, select, label')) {
        if (!visible(el) || (el.tagName === 'LABEL' && !el.querySelector('input[type=checkbox]'))) continue
        const box = el.getBoundingClientRect()
        // A field inside a taller box is tapped through the box.
        const tall = el.tagName === 'INPUT' ? el.parentElement.getBoundingClientRect().height : box.height
        const what = `${el.tagName} "${(el.getAttribute('aria-label') || el.innerText || el.placeholder || '').slice(0, 30)}"`
        if (tall < 44 || box.width < 44) problems.push(`small target: ${what} ${Math.round(box.width)}x${Math.round(tall)}`)
        const named = el.innerText?.trim() || el.getAttribute('aria-label') || el.labels?.length || el.placeholder
        if (!named) problems.push(`no name: ${what}`)
    }

    const rgb = (color) => (color.match(/[\d.]+/g) || []).map(Number)
    const light = ([r, g, b]) => {
        const f = (c) => (c / 255 <= 0.03928 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4)
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
    }
    const background = (el) => {
        for (let node = el; node; node = node.parentElement) {
            const c = rgb(getComputedStyle(node).backgroundColor)
            if (c.length === 3 || c[3] === 1) return c
        }
        return [255, 255, 255]
    }
    for (const el of document.querySelectorAll('body *')) {
        const text = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())
        if (!text || !visible(el) || el.closest('svg, button:disabled, option')) continue
        const style = getComputedStyle(el)
        const size = parseFloat(style.fontSize)
        const words = el.innerText.slice(0, 30)
        if (size < 13) problems.push(`small text ${size}px: ${words}`)
        const fg = rgb(style.color)
        if (fg[3] !== undefined && fg[3] < 1) continue
        const [hi, lo] = [light(fg), light(background(el))].sort((a, b) => b - a)
        const ratio = (hi + 0.05) / (lo + 0.05)
        const large = size >= 24 || (size >= 18.6 && Number(style.fontWeight) >= 700)
        if (ratio < (large ? 3 : 4.5)) problems.push(`low contrast ${ratio.toFixed(1)}: ${words}`)
    }
    return [...new Set(problems)]
}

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
