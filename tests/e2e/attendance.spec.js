import {
    test, expect, day, createFullDb, present, logIn, openAttendance, goTo,
    popup, totals, attendanceTitle, saveButton,
} from './fixtures.js'

const ALL = 'm1,m2,m3,m4,m5,m6'
const isToday = (s) => s.date === day(0)

const typedDate = (offset) => {
    const d = new Date()
    d.setDate(d.getDate() + offset)
    return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

async function pickDate(page, offset) {
    await page.fill('#date-picker', typedDate(offset))
    await page.keyboard.press('Enter')
    await expect(page.locator('#date-picker')).toHaveValue(typedDate(offset))
}

test('saving once creates one session, even on a double click', async ({ page, db, errors }) => {
    await openAttendance(page)
    await page.click('text="Santos"')
    await page.click('text=Dan Reyes')
    db.delay = (method) => (method === 'GET' ? 0 : 400)
    await saveButton(page).dblclick()
    await page.waitForURL('**/dashboard')

    const sessions = db.attendance_sessions.filter(isToday)
    expect(sessions).toHaveLength(1)
    expect(present(db, sessions[0].id)).toBe('m1,m2,m3,m4')

    db.delay = () => 0
    await goTo(page, 'Attendance')
    await expect(attendanceTitle(page)).toHaveText('Update Attendance')
    await expect(totals(page)).toContainText(/Total:\s*4/)
    expect(errors).toEqual([])
})

test.describe('with today already saved', () => {
    test.use({ db: async ({}, use) => { await use(createFullDb()) } }) // eslint-disable-line no-empty-pattern

    test('a failed load blocks saving and Retry recovers', async ({ page, db }) => {
        await logIn(page)
        db.fail = (method, table, url) => (method === 'GET' && url.searchParams.has('date') ? {} : null)
        await goTo(page, 'Attendance')
        await expect(page.getByText('Could not load')).toBeVisible({ timeout: 20_000 })
        await expect(page.getByText('Ana Santos')).toHaveCount(0)
        await expect(saveButton(page)).toBeDisabled()
        expect(present(db, 't')).toBe(ALL)

        db.fail = () => null
        await page.click('text="Try again"')
        await expect(totals(page)).toContainText(/Total:\s*6/)
    })

    test('nothing can be saved while the date is still loading', async ({ page, db }) => {
        await logIn(page)
        db.delay = (method, table, url) => (url.searchParams.has('date') ? 3000 : 0)
        await goTo(page, 'Attendance')
        await expect(saveButton(page)).toBeDisabled()
        await expect(page.getByText('Ana Santos')).toHaveCount(0)
        await expect(totals(page)).toContainText(/Total:\s*6/)
    })

    test('a failed save keeps the ticks, warns on leaving, and can be retried', async ({ page, db }) => {
        await openAttendance(page)
        db.fail = (method, table) => (method === 'POST' && table === 'attendance_records' ? { message: 'insert failed' } : null)
        await page.click('text="Update"')
        await expect(popup(page)).toContainText('insert failed')
        await page.click('.swal2-confirm')
        await expect(totals(page)).toContainText(/Total:\s*6/)

        await goTo(page, 'People')
        await expect(popup(page)).toContainText('Discard')
        await page.click('.swal2-cancel')

        db.fail = () => null
        await page.click('text="Update"')
        await page.waitForURL('**/dashboard')
        expect(present(db, 't')).toBe(ALL)
    })

    test('a failed delete stops the save without duplicating records', async ({ page, db }) => {
        await openAttendance(page)
        db.fail = (method) => (method === 'DELETE' ? { message: 'delete failed' } : null)
        await page.click('text="Update"')
        await expect(popup(page)).toContainText('delete failed')
        expect(db.attendance_records.filter((r) => r.session_id === 't')).toHaveLength(6)
    })
})

test('changing date loads fresh data and warns about unsaved ticks', async ({ page, db }) => {
    await openAttendance(page)
    await pickDate(page, -7)
    await expect(totals(page)).toContainText(/Total:\s*2/)
    await pickDate(page, -14)
    await expect(totals(page)).toContainText(/Total:\s*3/)

    db.attendance_records.forEach((r) => { if (r.session_id === 's1') r.present = true })
    await pickDate(page, -7)
    await expect(totals(page)).toContainText(/Total:\s*6/)
    await expect(popup(page)).toHaveCount(0)

    await page.click('text=Ana Santos')
    await page.fill('#date-picker', typedDate(-14))
    await expect(popup(page)).toContainText('Discard')
    await page.click('.swal2-cancel')
    await expect(totals(page)).toContainText(/Total:\s*5/)

    await page.fill('#date-picker', typedDate(-14))
    await page.click('.swal2-confirm')
    await expect(totals(page)).toContainText(/Total:\s*3/)

    await page.fill('#date-picker', '')
    await expect(page.getByText('Ana Santos')).toBeVisible()
})

test('leaving with unsaved ticks asks first', async ({ page, db }) => {
    await openAttendance(page)
    await page.click('text=Ana Santos')

    await goTo(page, 'People')
    await expect(popup(page)).toContainText('Discard')
    await page.click('.swal2-cancel')
    await expect(page).toHaveURL(/\/attendance\/take$/)
    await expect(totals(page)).toContainText(/Total:\s*1/)

    await page.goBack()
    await expect(popup(page)).toContainText('Discard')
    await page.click('.swal2-cancel')

    // Logout now lives on Account, so leaving for it asks first.
    await goTo(page, 'Account')
    await expect(popup(page)).toContainText('Discard')
    await page.click('.swal2-cancel')
    expect(db.log.some((l) => l.includes('logout'))).toBe(false)

    const blocked = await page.evaluate(() => {
        const event = new Event('beforeunload', { cancelable: true })
        window.dispatchEvent(event)
        return event.defaultPrevented
    })
    expect(blocked).toBe(true)

    await goTo(page, 'People')
    await page.click('.swal2-confirm')
    await expect(page).toHaveURL(/\/members$/)

    await goTo(page, 'Attendance')
    await page.getByText('Ana Santos').click()
    await page.getByText('Ana Santos').click()
    await goTo(page, 'People')
    await expect(page).toHaveURL(/\/members$/)
    await expect(popup(page)).toHaveCount(0)
})

test('a date that already has two sessions opens one of them', async ({ page, db }) => {
    db.attendance_sessions.push({ id: 'a', date: day(0) }, { id: 'b', date: day(0) })
    db.attendance_records.push({ session_id: 'b', member_id: 'm1', present: true })
    await openAttendance(page)
    await expect(attendanceTitle(page)).toHaveText('Update Attendance')
    await expect(totals(page)).toContainText(/Total:\s*1/)
    await page.click('text=Dan Reyes')
    await page.click('text="Update"')
    await page.waitForURL('**/dashboard')
    expect(db.attendance_sessions.filter(isToday)).toHaveLength(2)
    expect(present(db, 'b')).toBe('m1,m4')
})

test('two families with the same name stay separate', async ({ page, db }) => {
    db.families.push({ id: 'f9', family_name: 'Santos' })
    db.members.push({ id: 'm9', family_id: 'f9', name: 'Zed Santos', category: 'Adult' })
    db.attendance_records.push({ session_id: 's1', member_id: 'm9', present: true })
    await openAttendance(page)
    const headings = page.locator('main span:text-is("Santos")')
    await expect(headings).toHaveCount(2)
    await headings.first().click()
    await expect(totals(page)).not.toContainText(/Total:\s*4/)

    await goTo(page, 'History')
    await page.click('.swal2-confirm')
    await page.locator('button[title="View details"]').first().click()
    await expect(page.getByText('Zed Santos')).toBeVisible()
    await expect(page.locator('main :text-is("Santos")')).toHaveCount(2)
})
