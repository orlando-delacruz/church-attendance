import {
    test, expect, day, createFullDb, present, logIn, openAttendance, goTo,
    popup, count, dateButton, pickDate, saveButton, person, tap,
} from './fixtures.js'

const ALL = 'm1,m2,m3,m4,m5,m6'
const isToday = (s) => s.date === day(0)
const saved = (page) => page.getByRole('heading', { name: 'Saved!' })
const note = (page) => page.getByText('Already saved. You are changing it.')
// On phones the bottom bar is hidden here, so these tests leave by the side bar.
const leave = (page) => goTo(page, 'People')

test('saving once creates one session, even on a double click', async ({ page, db, errors }) => {
    await openAttendance(page)
    await page.getByRole('region', { name: 'Santos family' }).getByRole('button', { name: 'All here' }).click()
    await tap(page, 'Dan Reyes')
    db.delay = (method) => (method === 'GET' ? 0 : 400)
    await saveButton(page).dblclick()
    await expect(saved(page)).toBeFocused()
    await expect(page.getByText('4 people came today')).toBeVisible()

    const sessions = db.attendance_sessions.filter(isToday)
    expect(sessions).toHaveLength(1)
    expect(present(db, sessions[0].id)).toBe('m1,m2,m3,m4')

    db.delay = () => 0
    await page.getByRole('button', { name: 'Done' }).click()
    await expect(page).toHaveURL(/\/dashboard$/)
    await goTo(page, 'Attendance')
    await expect(note(page)).toBeVisible()
    await expect(count(page)).toHaveText('4')
    expect(errors).toEqual([])
})

test('names can be marked with the keyboard', async ({ page }) => {
    await openAttendance(page)
    await person(page, 'Ana Santos').focus()
    await page.keyboard.press('Space')
    await expect(person(page, 'Ana Santos')).toBeChecked()
    await expect(count(page)).toHaveText('1')
})

test.describe('with today already saved', () => {
    test.use({ db: async ({}, use) => { await use(createFullDb()) } }) // eslint-disable-line no-empty-pattern

    test('a failed load blocks saving and Try again recovers', async ({ page, db }) => {
        await logIn(page)
        db.fail = (method, table, url) => (method === 'GET' && url.searchParams.has('date') ? {} : null)
        await goTo(page, 'Attendance')
        await expect(page.getByText('Could not load')).toBeVisible({ timeout: 20_000 })
        await expect(page.getByRole('checkbox')).toHaveCount(0)
        await expect(saveButton(page)).toBeDisabled()
        expect(present(db, 't')).toBe(ALL)

        db.fail = () => null
        await page.getByRole('button', { name: 'Try again' }).click()
        await expect(count(page)).toHaveText('6')
    })

    test('nothing can be saved while the date is still loading', async ({ page, db }) => {
        await logIn(page)
        db.delay = (method, table, url) => (url.searchParams.has('date') ? 3000 : 0)
        await goTo(page, 'Attendance')
        await expect(saveButton(page)).toBeDisabled()
        await expect(page.getByRole('checkbox')).toHaveCount(0)
        await expect(count(page)).toHaveText('6')
    })

    test('a failed save keeps the ticks, warns on leaving, and can be retried', async ({ page, db }) => {
        await openAttendance(page)
        db.fail = (method, table) => (method === 'POST' && table === 'attendance_records' ? { message: 'insert failed' } : null)
        await saveButton(page).click()
        await expect(popup(page)).toContainText('insert failed')
        await page.click('.swal2-confirm')
        await expect(count(page)).toHaveText('6')

        await leave(page)
        await expect(popup(page)).toContainText('not saved yet')
        await page.click('.swal2-cancel')

        db.fail = () => null
        await saveButton(page).click()
        await expect(saved(page)).toBeVisible()
        expect(present(db, 't')).toBe(ALL)
    })

    test('a failed delete stops the save without duplicating records', async ({ page, db }) => {
        await openAttendance(page)
        db.fail = (method) => (method === 'DELETE' ? { message: 'delete failed' } : null)
        await saveButton(page).click()
        await expect(popup(page)).toContainText('delete failed')
        expect(db.attendance_records.filter((r) => r.session_id === 't')).toHaveLength(6)
    })
})

test('changing date loads fresh data and warns about unsaved ticks', async ({ page, db }) => {
    await openAttendance(page)
    await pickDate(page, -7)
    await expect(count(page)).toHaveText('2')
    await pickDate(page, -14)
    await expect(count(page)).toHaveText('3')

    db.attendance_records.forEach((r) => { if (r.session_id === 's1') r.present = true })
    await pickDate(page, -7)
    await expect(count(page)).toHaveText('6')
    await expect(popup(page)).toHaveCount(0)

    await tap(page, 'Ana Santos')
    await pickDate(page, -14)
    await expect(popup(page)).toContainText('not saved yet')
    await page.click('.swal2-cancel')
    await expect(page.locator('.swal2-container')).toHaveCount(0)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog', { name: 'Pick a date' })).toHaveCount(0)
    await expect(count(page)).toHaveText('5')

    await pickDate(page, -14)
    await page.click('.swal2-confirm')
    await expect(count(page)).toHaveText('3')
    await expect(page.getByRole('dialog', { name: 'Pick a date' })).toHaveCount(0)
})

test('Escape closes the calendar, also with a day in focus', async ({ page }) => {
    await openAttendance(page)
    await dateButton(page).click()
    const sheet = page.getByRole('dialog', { name: 'Pick a date' })
    await sheet.locator('.react-datepicker__day[tabindex="0"]').focus()
    await page.keyboard.press('Escape')
    await expect(sheet).toHaveCount(0)
    await expect(dateButton(page)).toBeFocused()
})

test('the address can open a past date, and bad dates mean today', async ({ page }) => {
    await logIn(page)
    await page.goto(`/attendance/take?date=${day(-7)}`)
    await expect(count(page)).toHaveText('2')
    for (const bad of [day(3), '2026-02-31', 'abc']) {
        await page.goto(`/attendance/take?date=${bad}`)
        await expect(dateButton(page)).toContainText('Today')
    }
})

test('leaving with unsaved ticks asks first', async ({ page, db }) => {
    await openAttendance(page)
    await tap(page, 'Ana Santos')

    await leave(page)
    await expect(popup(page)).toContainText('not saved yet')
    await page.click('.swal2-cancel')
    await expect(page).toHaveURL(/\/attendance\/take$/)
    await expect(count(page)).toHaveText('1')

    await page.goBack()
    await expect(popup(page)).toContainText('not saved yet')
    await page.click('.swal2-cancel')

    await page.getByRole('button', { name: 'Close' }).click()
    await expect(popup(page)).toContainText('not saved yet')
    await page.click('.swal2-cancel')
    expect(db.log.some((l) => l.includes('logout'))).toBe(false)

    const blocked = await page.evaluate(() => {
        const event = new Event('beforeunload', { cancelable: true })
        window.dispatchEvent(event)
        return event.defaultPrevented
    })
    expect(blocked).toBe(true)

    await leave(page)
    await page.click('.swal2-confirm')
    await expect(page).toHaveURL(/\/members$/)

    await goTo(page, 'Attendance')
    await tap(page, 'Ana Santos')
    await tap(page, 'Ana Santos')
    await leave(page)
    await expect(page).toHaveURL(/\/members$/)
    await expect(popup(page)).toHaveCount(0)
})

test('a date that already has two sessions opens one of them', async ({ page, db }) => {
    db.attendance_sessions.push({ id: 'a', date: day(0) }, { id: 'b', date: day(0) })
    db.attendance_records.push({ session_id: 'b', member_id: 'm1', present: true })
    await openAttendance(page)
    await expect(note(page)).toBeVisible()
    await expect(count(page)).toHaveText('1')
    await tap(page, 'Dan Reyes')
    await saveButton(page).click()
    await expect(saved(page)).toBeVisible()
    expect(db.attendance_sessions.filter(isToday)).toHaveLength(2)
    expect(present(db, 'b')).toBe('m1,m4')
})

test('two families with the same name stay separate', async ({ page, db }) => {
    db.families.push({ id: 'f9', family_name: 'Santos' })
    db.members.push({ id: 'm9', family_id: 'f9', name: 'Zed Santos', category: 'Adult' })
    db.attendance_records.push({ session_id: 's1', member_id: 'm9', present: true })
    await openAttendance(page)
    const cards = page.getByRole('region', { name: 'Santos family' })
    await expect(cards).toHaveCount(2)
    await cards.first().getByRole('button', { name: 'All here' }).click()
    await expect(count(page)).not.toHaveText('4')

    await goTo(page, 'History')
    await page.click('.swal2-confirm')
    await page.locator('main a[href="/history/s1"]').click()
    await expect(page.getByText('Zed Santos')).toBeVisible()
    await expect(page.getByRole('region', { name: 'Santos family' })).toHaveCount(2)
})
