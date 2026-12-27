import { test, expect, day, logIn, goTo } from './fixtures.js'

const headings = (page) => page.locator('section[aria-label$=" family"] h2')
const santos = (page) => page.getByRole('region', { name: 'Santos family' }).locator('b')

test.use({ viewport: { width: 820, height: 900 } })

test('families and people are listed A to Z', async ({ page, db }) => {
    db.families.push({ id: 'f0', family_name: 'abad' })
    db.members.push(
        { id: 'z1', family_id: 'f1', name: 'Aaron Santos', category: 'Adult' },
        { id: 'z2', family_id: 'f0', name: 'Zia Abad', category: 'Youth' },
    )
    db.attendance_records.push({ session_id: 's1', member_id: 'z2', present: true })
    db.attendance_records.push({ session_id: 's1', member_id: 'z1', present: true })
    await logIn(page)

    for (const screen of ['People', 'Attendance']) {
        await goTo(page, screen)
        await page.getByText('Zia Abad').waitFor()
        await expect(headings(page)).toHaveText(['abad', 'Cruz', 'Reyes', 'Santos'])
        await expect(santos(page)).toHaveText(['Aaron Santos', 'Ana Santos', 'Ben Santos', 'Cara Santos'])
    }

    await page.goto(`/history/${day(-7)}`)
    await page.getByText('Zia Abad').waitFor()
    await expect(headings(page)).toHaveText(['abad', 'Santos'])
    await expect(santos(page)).toHaveText(['Aaron Santos', 'Ana Santos', 'Ben Santos'])
})
