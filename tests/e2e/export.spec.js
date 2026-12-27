// PDF reports, also with no internet.
import fs from 'node:fs'
import { test, expect, day, logIn, goTo } from './fixtures.js'

const download = async (page, click) => {
    const [file] = await Promise.all([page.waitForEvent('download'), click()])
    return { name: file.suggestedFilename(), text: fs.readFileSync(await file.path(), 'latin1') }
}

test('history can be exported for all dates or a range', async ({ page }) => {
    await logIn(page)
    await goTo(page, 'History')
    await page.getByRole('button', { name: 'Export PDF' }).click()
    await expect(page.getByRole('dialog')).toContainText('7 dates will be included')
    const all = await download(page, () => page.getByRole('button', { name: 'Save PDF' }).click())
    expect(all.name).toBe('attendance-all.pdf')
    expect(all.text).toContain('Attendance History Report')

    await page.getByRole('button', { name: 'Export PDF' }).click()
    await page.getByLabel('From').fill(day(-14))
    await page.getByLabel('To').fill(day(-7))
    await expect(page.getByRole('dialog')).toContainText('2 dates will be included')
    const range = await download(page, () => page.getByRole('button', { name: 'Save PDF' }).click())
    expect(range.name).toBe(`attendance-${day(-14)}-to-${day(-7)}.pdf`)

    await page.getByRole('button', { name: 'Export PDF' }).click()
    await page.getByLabel('From').fill(day(1))
    await expect(page.getByRole('button', { name: 'Save PDF' })).toBeDisabled()
})

test('one date can be exported with the names, offline', async ({ page, context }) => {
    await logIn(page)
    await goTo(page, 'History')
    await page.locator(`main a[href="/history/${day(-7)}"]`).click()
    await page.getByText('Ana Santos').waitFor()
    // Load the PDF code once, then cut the internet; in the installed app it is stored.
    await download(page, () => page.getByRole('button', { name: 'Export PDF' }).click())
    await context.setOffline(true)
    const report = await download(page, () => page.getByRole('button', { name: 'Export PDF' }).click())
    expect(report.name).toBe(`attendance-${day(-7)}.pdf`)
    expect(report.text).toContain('Ana Santos')
    expect(report.text).not.toContain('Dan Reyes')
})
