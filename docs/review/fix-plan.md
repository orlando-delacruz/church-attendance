# Fix plan

Status: Phase 1 and Phase 3 implemented and tested against a simulated database (not committed). Phases 2, 4 and 5 are not started.
One change from the plan: loading a date reads all its sessions instead of using `maybeSingle()`, so dates that already have duplicates still open.
Evidence for every issue is in [implementation-review.md](implementation-review.md).
Do the phases in order. Each one can be released on its own, and each ends with the checks at the bottom.

## Phase 1: Stop data loss and the blank app (no database change)

| Issue | Change | Files |
| --- | --- | --- |
| Blank app after a deploy | Load pages from the network first and use the cache only when offline. Cache built files as they are used. Change the cache name so stuck phones recover. | `public/sw.js` |
| Failed load wipes attendance | Use `maybeSingle()` and throw real errors. Show an error with Retry and keep saving blocked. | `attendanceService.js`, `TakeAttendancePage.jsx` |
| Saving before load wipes attendance | Hide the list and disable Submit until the chosen date has loaded. | `TakeAttendancePage.jsx` |
| Double-click creates two sessions | Use `isPending`. In `getOrCreateSession`, use `maybeSingle()` and throw errors instead of creating another session. | same two files |
| Old ticks on a revisited date | Fill the form only from freshly loaded data. This also fixes the lint error. | `TakeAttendancePage.jsx` |
| Save ignores errors | Check the member-read and delete errors before continuing. This reduces the risk; Phase 2 removes it. | `attendanceService.js` |

## Phase 2: Database safety (needs you)

1. Read-only check of the live database: column types, unique rules, delete rules, access policies (RLS), and whether public sign-up is on. Look for duplicate sessions and records.
2. Show you any duplicates. You decide which to keep. Back up before removing anything.
3. Add unique rules on `attendance_sessions(date)` and `attendance_records(session_id, member_id)`.
4. Add one database function that saves a date's attendance all together or not at all, running with the caller's permissions so RLS still applies. Point `saveAttendance` at it.
5. If RLS is missing or too open, limit all four tables to signed-in users.
6. If deleting a member erases past attendance, decide whether to archive members instead.

The SQL goes in `supabase/migrations/` and is run on the live database only after you approve it.

## Phase 3: Errors, duplicates and correctness

- One shared error popup for every add, edit and delete action, and one shared "could not load" message with Retry.
- Block repeat submits in the Members and Families forms.
- Trim names, reject blank ones, and warn when a family name already exists.
- Group attendance and history by family ID, not name.
- Show new, empty families on the Members page.
- Log out only the current device.
- Warn before losing unsaved ticks.
- Update the refresh calls to `{ queryKey: [...] }`. After saving attendance, also refresh `all-sessions` and `session-detail`.

## Phase 4: Dependencies and tests

- Repair `package-lock.json`, run `npm audit fix` without `--force`, and retest.
- Add a small automated browser test set for the Phase 1 to 3 bugs, using a simulated database. This adds Playwright as a development-only dependency, so it needs your approval.

## Phase 5: Usability

- Real checkboxes, button labels, and popups that close with Escape and submit with Enter.
- Darker text on gold.
- Check mark instead of minus for people who were present; "no results" messages; "Email" label on login; return to the requested page after login.
- Correct app icon sizes, fix the family-name font size, remove the unused `ThemeSwitcher.js`.
- Optional: load screens separately to shrink the 849 kB script.

## Checks after every phase

- `npm run lint` and `npm run build` pass.
- Rerun the failing scenario for each fixed bug, and the main flows on desktop and a 360 px phone screen.
- After Phase 1, install one build, publish a second, and confirm the app opens with the new version.
- Update the review report and the known issues in `AGENTS.md`.

## Decisions needed

1. Approve Phase 1.
2. How I may read the live database for Phase 2.
3. Whether helpers share one login.
4. Whether Playwright may be added.
