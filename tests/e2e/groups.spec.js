// Groups, their officers and photo, attendance by folder, and the reports per group.
import { readFile } from 'node:fs/promises'
import {
    test, expect, createGroupDb, officers, day, logIn, goTo, tap, person, popup, count, saveButton, dateButton,
} from './fixtures.js'
import { audit } from './audit.js'
import { applyAll, applyOp } from '../../src/lib/offline/apply.js'

test.use({ db: async ({}, use) => { await use(createGroupDb()) } }) // eslint-disable-line no-empty-pattern

const sheet = (page) => page.getByRole('dialog')
const save = (page) => sheet(page).getByRole('button', { name: /^Save/ }).click()
const groupOf = (db, id) => db.members.find((m) => m.id === id).group_id
const officerCard = (page) => page.getByRole('region', { name: 'Officers' })

async function popupDone(page) {
    await expect(popup(page)).toBeVisible({ timeout: 15_000 })
    await expect(page.locator('.swal2-container')).toHaveCount(0)
}

async function openGroups(page) {
    await logIn(page)
    await goTo(page, 'People')
    await page.getByRole('link', { name: 'Groups' }).click()
    await expect(page.getByRole('navigation', { name: 'Groups' })).toBeVisible()
}

// A picture made in the browser, as a file to choose.
const picture = async (page, width, height) => ({
    name: 'group.png',
    mimeType: 'image/png',
    buffer: Buffer.from(await page.evaluate(([w, h]) => {
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        canvas.getContext('2d').fillRect(0, 0, w / 2, h)
        return canvas.toDataURL().split(',')[1]
    }, [width, height]), 'base64'),
})

test('a group can be added with a photo, renamed and deleted', async ({ page, db, errors }) => {
    await openGroups(page)

    await page.getByRole('button', { name: 'Add group' }).click()
    await page.getByRole('textbox', { name: 'Group name' }).fill('emerald')
    await save(page)
    await expect(popup(page)).toContainText('Group name already exists')
    await page.getByRole('button', { name: 'Cancel' }).click()

    await page.getByRole('textbox', { name: 'Group name' }).fill('Ruby')
    await page.locator('input[accept="image/*"]').setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') })
    await expect(popup(page)).toContainText('not a photo')
    await page.getByRole('button', { name: 'OK' }).click()
    await page.locator('input[accept="image/*"]').setInputFiles(await picture(page, 3000, 1500))
    await expect(sheet(page).getByRole('img', { name: 'Ruby group photo' })).toBeVisible()
    await save(page)
    await popupDone(page)

    const ruby = db.groups.find((g) => g.name === 'Ruby')
    expect(ruby.photo_version).toBeTruthy()
    expect(db.group_photos[0].data).toMatch(/^data:image\/jpeg;base64,/)
    const size = await page.evaluate((src) => new Promise((done) => {
        const image = new Image()
        image.onload = () => done([image.width, image.height])
        image.src = src
    }), db.group_photos[0].data)
    expect(size).toEqual([800, 400])

    await page.getByRole('navigation', { name: 'Groups' }).getByRole('link', { name: /Ruby/ }).click()
    await expect(page.getByRole('img', { name: 'Ruby group photo' })).toBeVisible()
    await page.getByRole('button', { name: 'Edit Ruby group' }).click()
    await page.getByRole('textbox', { name: 'Group name' }).fill('Topaz')
    await sheet(page).getByRole('button', { name: 'Remove photo' }).click()
    await save(page)
    await popupDone(page)
    expect(db.groups.find((g) => g.id === ruby.id)).toMatchObject({ name: 'Topaz', photo_version: null })
    expect(db.group_photos).toEqual([])

    await page.getByRole('navigation', { name: 'Groups' }).getByRole('link', { name: /Emerald/ }).click()
    await page.getByRole('button', { name: 'Edit Emerald group' }).click()
    await sheet(page).getByRole('button', { name: 'Delete this group' }).click()
    await page.getByRole('button', { name: 'Yes, delete' }).click()
    await popupDone(page)
    expect(db.groups.map((g) => g.name).sort()).toEqual(['Sapphire', 'Topaz'])
    expect(db.positions).toEqual([])
    expect(db.members).toHaveLength(6)
    expect(groupOf(db, 'm1')).toBeNull()
    expect(db.attendance_records).toHaveLength(42)
    expect(errors).toEqual([])
})

test('positions can be added, filled by one or more, and deleted', async ({ page, db }) => {
    await openGroups(page)
    await expect(officerCard(page)).toContainText('Ana Santos')

    await page.getByRole('button', { name: 'Add position' }).click()
    await page.getByRole('textbox', { name: 'Position name' }).fill('secretary')
    await save(page)
    await expect(popup(page)).toContainText('Position name already exists')
    await page.getByRole('button', { name: 'Cancel' }).click()
    await page.getByRole('textbox', { name: 'Position name' }).fill('Leader')
    await save(page)
    await popupDone(page)
    await expect(officerCard(page)).toContainText('No one yet')

    await officerCard(page).getByRole('button', { name: /Leader/ }).click()
    // Only people of this group are offered.
    await expect(sheet(page).getByRole('checkbox')).toHaveCount(3)
    await tap(page, 'Ben Santos')
    await tap(page, 'Cara Santos')
    await save(page)
    await popupDone(page)
    expect(officers(db)).toEqual({ Secretary: 'm1', Leader: 'm2,m3' })

    await officerCard(page).getByRole('button', { name: /Leader/ }).click()
    await sheet(page).getByRole('button', { name: 'Delete this position' }).click()
    await page.getByRole('button', { name: 'Yes, delete' }).click()
    await popupDone(page)
    expect(officers(db)).toEqual({ Secretary: 'm1' })
})

test('choosing and moving people warns before a position is lost', async ({ page, db }) => {
    await openGroups(page)
    await page.getByRole('navigation', { name: 'Groups' }).getByRole('link', { name: /Sapphire/ }).click()
    await page.getByRole('button', { name: 'Choose people' }).click()
    await expect(sheet(page)).toContainText('now in Emerald')
    await tap(page, 'Ana Santos')
    await tap(page, 'Finn Cruz')
    await save(page)
    await expect(popup(page)).toContainText('Ana Santos will no longer hold a position')
    await page.getByRole('button', { name: 'Cancel' }).click()
    expect(groupOf(db, 'm1')).toBe('g1')

    await save(page)
    await page.getByRole('button', { name: 'Yes, move' }).click()
    await popupDone(page)
    expect([groupOf(db, 'm1'), groupOf(db, 'm6')]).toEqual(['g2', 'g2'])
    expect(officers(db)).toEqual({ Secretary: '' })

    // The same from the person's own form.
    await goTo(page, 'People')
    await page.getByRole('button', { name: 'Edit Finn Cruz' }).click()
    await page.getByLabel('Group', { exact: true }).selectOption('')
    await save(page)
    await popupDone(page)
    expect(groupOf(db, 'm6')).toBeNull()
})

test('attendance is marked folder by folder and saved once', async ({ page, db, errors }) => {
    await logIn(page)
    await goTo(page, 'Attendance')
    const folder = (name) => page.getByRole('button', { name: new RegExp(`^${name}`) })
    await expect(folder('Emerald')).toContainText('No one marked yet')
    await expect(folder('No group')).toContainText('No one marked yet')

    await folder('Emerald').click()
    await expect(page.getByRole('checkbox')).toHaveCount(3)
    await tap(page, 'Ben Santos')
    await page.goBack()
    await expect(folder('Emerald')).toContainText('Partly marked')

    await folder('Sapphire').click()
    await page.getByRole('button', { name: 'All here' }).click()
    await page.getByRole('button', { name: 'All groups' }).click()
    await expect(folder('Sapphire')).toContainText('Everyone is here')

    await page.getByLabel('Search a name').fill('finn')
    await tap(page, 'Finn Cruz')
    await page.getByLabel('Search a name').fill('')
    await expect(count(page)).toHaveText('4')

    await saveButton(page).click()
    await expect(page.getByRole('heading', { name: 'Saved!' })).toBeVisible()
    const today = db.attendance_sessions.find((s) => s.date === day(0))
    const here = db.attendance_records.filter((r) => r.session_id === today.id && r.present).map((r) => r.member_id)
    expect(here.sort()).toEqual(['m2', 'm4', 'm5', 'm6'])
    expect(errors).toEqual([])
})

test('leaving a folder keeps the ticks, and changing date still warns', async ({ page }) => {
    await logIn(page)
    await goTo(page, 'Attendance')
    await page.getByRole('button', { name: /^Emerald/ }).click()
    await tap(page, 'Ana Santos')
    await dateButton(page).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Close' }).click()
    await page.getByRole('button', { name: 'All groups' }).click()
    await page.getByRole('button', { name: 'Close' }).click()
    await expect(popup(page)).toContainText('You have not saved yet')
    await page.getByRole('button', { name: 'Stay here' }).click()
    await page.getByRole('button', { name: /^Emerald/ }).click()
    await expect(person(page, 'Ana Santos')).toBeChecked()
})

test('history shows and exports each group', async ({ page }) => {
    await logIn(page)
    await page.goto(`/history/${day(-21)}`)
    const byGroup = page.getByRole('region', { name: 'By group' })
    await expect(byGroup).toContainText('Emerald')
    await expect(byGroup).toContainText('3 of 3')
    await expect(byGroup).toContainText('1 of 2')

    const pdf = async (button) => {
        const download = page.waitForEvent('download')
        await button.click()
        return readFile(await (await download).path(), 'latin1')
    }
    const oneDate = await pdf(page.getByRole('button', { name: 'Export PDF' }))
    expect(oneDate).toContain('Group: Emerald')
    expect(oneDate).toContain('Group: Sapphire')

    await page.getByLabel('Group', { exact: true }).selectOption('Sapphire')
    await expect(page.getByText('Dan Reyes')).toBeVisible()
    await expect(page.getByText('Ana Santos')).toHaveCount(0)

    await goTo(page, 'History')
    await page.getByRole('button', { name: /Export/ }).click()
    await sheet(page).getByLabel('Group').selectOption('Emerald')
    const download = page.waitForEvent('download')
    await sheet(page).getByRole('button', { name: 'Save PDF' }).click()
    expect((await download).suggestedFilename()).toBe('attendance-emerald-all.pdf')
})

test('group work done offline survives a restart and reaches the server once', async ({ page, context, db }) => {
    await openGroups(page)
    await context.setOffline(true)
    db.fail = () => ({ abort: true })

    await page.getByRole('button', { name: 'Add group' }).click()
    await page.getByRole('textbox', { name: 'Group name' }).fill('Ruby')
    await page.locator('input[accept="image/*"]').setInputFiles(await picture(page, 400, 300))
    await expect(sheet(page).getByRole('img')).toBeVisible()
    await save(page)
    await popupDone(page)
    await page.getByRole('navigation', { name: 'Groups' }).getByRole('link', { name: /Ruby/ }).click()
    await page.getByRole('button', { name: 'Choose people' }).click()
    await tap(page, 'Finn Cruz')
    await save(page)
    await popupDone(page)
    await page.getByRole('button', { name: 'Add position' }).click()
    await page.getByRole('textbox', { name: 'Position name' }).fill('Leader')
    await tap(page, 'Finn Cruz')
    await save(page)
    await popupDone(page)

    const again = await context.newPage()
    await page.close()
    db.fail = () => null
    await context.setOffline(false)
    await again.goto('/groups')
    await expect(again.getByRole('navigation', { name: 'Groups' })).toContainText('Ruby')
    await expect.poll(() => officers(db).Leader).toBe('m6')
    const ruby = db.groups.filter((g) => g.name === 'Ruby')
    expect(ruby).toHaveLength(1)
    expect(groupOf(db, 'm6')).toBe(ruby[0].id)
    expect(db.group_photos.map((p) => p.group_id)).toEqual([ruby[0].id])
})

test('a phone updating from the old release keeps its waiting work and groups', async () => {
    // Stored before groups existed, with a change still waiting.
    const old = { families: [], members: [], sessions: [] }
    expect(applyAll(old, [])).toMatchObject({ groups: [], positions: [], photos: {} })

    const data = applyAll(old, [
        { type: 'saveMember', id: 'm', familyId: 'f', name: 'A', category: 'Adult', groupId: 'g' },
        { type: 'savePosition', id: 'p', groupId: 'g', name: 'Leader', memberIds: ['m'] },
    ])
    const renamed = applyOp(data, { type: 'saveMember', id: 'm', familyId: 'f', name: 'B', category: 'Adult' })
    expect(renamed.members[0].group_id).toBe('g')
    expect(renamed.positions[0].member_ids).toEqual(['m'])
})

for (const width of [360, 1280]) {
    test(`group screens are usable at ${width}px`, async ({ page, db, errors }) => {
        await page.setViewportSize({ width, height: 844 })
        db.group_photos = [{ group_id: 'g1', data: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==' }]
        db.groups.find((g) => g.id === 'g1').photo_version = 'v1'
        await logIn(page)
        const check = async () => {
            await expect(page.getByRole('status', { name: 'Loading' })).toHaveCount(0)
            expect(await page.evaluate(audit)).toEqual([])
        }
        for (const path of ['/groups', '/groups/g1', '/groups/none', `/history/${day(-7)}`, '/attendance/take', '/attendance/take?group=g1']) {
            await page.goto(path)
            await expect(page.locator('h1')).toBeVisible()
            await check()
        }
        await page.goto('/groups/g1')
        await page.getByRole('button', { name: /Secretary/ }).click()
        await check()
        expect(errors).toEqual([])
    })
}
