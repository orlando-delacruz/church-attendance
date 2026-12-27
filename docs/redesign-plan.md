# App redesign: implementation plan

Status: all phases are built on `redesign/app-ui`, except the release steps of Phase 8 (preview link, your phone test, merge).

Differences from the plan:
- The notch spacing moved from Phase 1 to Phase 2.
- "You have not saved yet" and delete questions are popups that sit at the bottom on phones, not separate sheets.
- The "Clear Check" button is gone, as in the prototype; each family has Clear.
Design to match: [prototype, version 2](https://claude.ai/artifact/D3RYW5cQ7nVS2UskHHhbpn).

## Rules for every phase

- **Do not change how data is loaded or saved.** `src/services/*`, query keys, the draft and save logic in `TakeAttendancePage.jsx`, `useUnsavedGuard`, `main.jsx` error handling and `public/sw.js` stay as they are, except where a phase below says otherwise.
- Work on the branch `redesign/app-ui`. The live app stays unchanged until Phase 8. Old and new screens will look mixed on the branch until then.
- Each phase ends with a check, one commit and a short report. The next phase starts after your OK.
- The database keeps the value `Children`. Only the label for one person changes to "Child".
- Text is at least 13 px, touch areas at least 44 px, contrast at least 4.5:1, and everything works by keyboard.

**Checks after every phase:** `npm run lint`, `npm run build`, the browser tests, and a look at 360, 390, 768 and 1280 px beside the prototype.

---

## Phase 0: Safe starting point

1. Commit the finished bug fixes and documents, separate from the redesign.
2. Create the branch `redesign/app-ui`.
3. Move the bug-fix browser tests, which now exist only in a temporary folder, into the project. They use a simulated database, never the live one. This adds Playwright as a development-only package.

**Done when:** all current tests pass on the new branch with no design changes.

## Phase 1: Colors, font and shared pieces

1. Update `themes/themes.js` and `GlobalStyle.js`: greens, gold, group colors (adult teal, youth purple, child pink), sizes and shadows.
2. Update `index.html` and `manifest.json`: Figtree font, green theme color, space for phone notches.
3. Create `src/components/ui/`:

| Piece | Used by |
| --- | --- |
| `Icon` (built in, so icons also work with a weak connection) | everywhere |
| `Button`, `TextField`, `SearchField` | everywhere |
| `GroupChips`, `GroupTiles`, `PersonAvatar` | Attendance, Home, People, History |
| `FamilyCard`, `DateTile` | Attendance, People, Home, History |
| `BottomSheet` (native `<dialog>`: Escape closes, focus stays inside) | forms, calendar, help |
| `EmptyState`, `Skeleton` | lists |

4. Put the shared group names, icons and colors in one file, and the repeated `computeTotals` and `formatDate` in one helper.
5. Restyle `LoadError.jsx` and the popups in `lib/dialogs.js` to match. Add one shared delete confirmation and one success message, replacing about 14 copies.

**Done when:** each piece works by touch and keyboard, and existing pages still work.

## Phase 2: App frame and login

1. Rewrite `components/layout/`: green header with your logo, bottom bar on phones, side bar from 768 px. Remove the hamburger menu.
2. Let a page hide the bottom bar (needed for Take attendance).
3. Add an `/account` page with email and Log out, so logout is never missing. It must still call `confirmLeave` and sign out only this device.
4. Rebuild `LoginPage`: church illustration, logo, Show password, clear error and loading states. What you typed stays after a wrong password.

**Done when:** login, wrong password, logout, and moving between all pages work on phone and computer.

## Phase 3: Take attendance (most important, highest risk)

1. New header with date, hint, search, group chips and family cards with "All here".
2. Real checkbox behavior for each person, readable by screen readers.
3. Fixed bottom bar with the count and "Save attendance".
4. Calendar in a bottom sheet using the existing `react-datepicker`. One tap picks the date; saved dates are highlighted; future dates are blocked.
5. "Saved!" screen with totals, replacing the timed popup.
6. "You have not saved yet" sheet when leaving.
7. Read an optional `?date=yyyy-MM-dd` from the address, for the Edit button in History. Ignore invalid and future dates.

**Done when:** every earlier data-loss test passes again: failed load, slow load, failed save, double tap, old data, date change and leaving without saving.

## Phase 4: Home

1. Header with logo, illustration and today's date. "Happy Sabbath!" shows on Saturdays, "Welcome!" on other days.
2. "Who is here today?" card, or "Today is done" when today is already saved.
3. Last Sabbath totals by group, and past Sabbaths.

No new database request is needed; the current recent-sessions data is enough.

**Done when:** totals match the saved records, and both the "not taken" and "done" states are correct.

## Phase 5: People

1. Combine Members and Families into one People page at `/members`. `/families` forwards to it, so old links work.
2. Families are the headings, including families with no one in them yet.
3. One Add button: "A person" or "A family". Edit and delete open in bottom sheets.
4. Keep the current protection: trimmed names, no blank names, duplicate family warning, no double saves.
5. Remove `FamilyPage`.

**Done when:** add, edit, delete, search and filter work for people and families, including failed saves.

## Phase 6: History

1. History page: chart of the last 7 saved dates, then dates grouped by month and year.
2. One-date page: totals, names by family, search, Edit and Delete with words.
3. Edit opens Take attendance on that date.
4. Empty, loading and no-connection screens.

**Done when:** opening, editing and deleting a date updates Home and History correctly.

## Phase 7: Account extras and help

1. "How to use this app" with 3 steps.
2. "Install the app" button in Account, sharing the logic in `InstallPrompt.jsx`. Show it only when the phone allows it; iPhones get short written steps.
3. Restyle the automatic install banner so it does not cover the bottom bar.

**Done when:** install works on Android Chrome, and iPhone shows the right steps.

## Phase 8: Cleanup, full test and release

1. Remove unused styles, `ThemeSwitcher.js`, old loading code and packages no longer used.
2. Update `AGENTS.md`, `README.md` and the review report.
3. Run every test again, plus a keyboard-only pass and an accessibility check.
4. Put it on a Vercel preview link for you to try on your phone.
5. **You test and approve.** Only then merge to `main` and release.
6. After release, confirm that an already installed app updates to the new design.

If something goes wrong after release, the previous Vercel deployment can be restored.

---

## Not included

- Database changes. The earlier critical issue remains: a save that fails midway erases that date until you save again (Phase 2 of `docs/review/fix-plan.md`). I recommend doing it right after this redesign, or before release if you want the safest option.
- Dark mode, other languages, user roles and reports.

## What I need from you

1. OK to commit the current bug fixes (Phase 0).
2. OK to add Playwright for tests (development only, not part of the app).
3. The Supabase values in `.env`, so you can view the new screens with real data. I can build and test without them.
4. Your phone test in Phase 8.
