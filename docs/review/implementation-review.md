# Implementation review

## Executive summary

All findings resolved in code and database. Not yet released or tried on a real phone.

## Latest review

- Timestamp — 2026-12-27T14:59:26+00:00
- Id — 550ca644-dbdc-4701-9d74-dc1d4f628a2e
- Mode — verify
- Scope — Offline mode, database hardening and leftovers on feature/offline
- Branch — feature/offline
- Commit — HEAD
- Worktree — primary checkout
- Outcome — partial

## Counts

- Critical — 5
- High — 4
- Medium — 8
- Low — 3
- Informational — 0
- Open — 0
- In Progress — 0
- Needs Verification — 0
- Resolved — 20
- Reopened — 0
- Accepted Risk — 0

## Skills

- implementation-review: guidance

## Validation results

- eslint: passed
- Playwright with simulated Supabase: 56 passed
- npm audit: 0 vulnerabilities
- SQL tested on local Postgres

## Coverage

- Offline sync, redesigned screens

## Limitations

- Real phones, iPhone, screen readers and the deployed site not tested. Offline sync not exercised against the live database.

## Remediation priorities

- Phone test on a preview, then release

## Active findings

None recorded.

## Resolved findings

### IR-029F6B2D72C5F013 — App opens to a blank screen after a new deployment

- Category — deployment
- Severity — Critical
- Status — Resolved
- Description — The service worker keeps the first index.html it saw and always serves it for \`/\`.
- Evidence — Reproduced with two builds behind an SPA fallback server: the second visit to \`/\` still loaded the old script name, got HTML back, and rendered nothing, also after reload.
- Cause — Cache-first for the page with a cache name that never changes; vercel.json answers the missing old script with index.html.
- Impact — Installed users (start\_url \`/\`) can get a blank app after a release that changes the code.
- Recommendation — Load pages network-first with the cache only as offline fallback, bump the cache name so stuck devices recover.
- First detected — 2026-12-27T11:28:48+00:00
- Last verified — 2026-12-27T11:41:17+00:00
- Location — public/sw.js:1-26
- Location — vercel.json:1-8
- Prior evidence (resolution) — Upgrade from the old service worker to the new release recovers; a later release is picked up at once; app shell opens offline.

### IR-082476E895C2DF05 — A failed load looks like a new day, and saving wipes the saved attendance

- Category — data-integrity
- Severity — Critical
- Status — Resolved
- Description — Any error while loading a date is returned as \`null\`, which the page treats as no attendance yet.
- Evidence — Six present; load returned 500; page showed New Attendance; ticking one member and saving left one present.
- Cause — getTodaySession returns null for every error, not only for no rows.
- Impact — Silent loss of a date's saved attendance on a bad connection.
- Recommendation — Use maybeSingle(), throw real errors, show a retry message and block saving.
- First detected — 2026-12-27T11:28:48+00:00
- Last verified — 2026-12-27T11:41:17+00:00
- Location — src/services/attendanceService.js:34-43
- Location — src/pages/TakeAttendance/TakeAttendancePage.jsx:44-67
- Prior evidence (resolution) — Forced 500 on load: error with Retry, Submit disabled, records unchanged, Retry restores ticks.

### IR-427825C2250EDA81 — Anyone with the public key could read and delete all data

- Category — security
- Severity — Critical
- Status — Resolved
- Description — Row security allowed everything to the public role and public sign-up was on.
- Evidence — Live policies showed 'Allow all' for public.
- Cause — Permissive policies.
- Impact — Member data could be read or destroyed without logging in.
- Recommendation — Login-only policies and sign-up off.
- First detected — 2026-12-27T14:59:25+00:00
- Last verified — 2026-12-27T14:59:26+00:00
- Location — supabase/migrations/20261227000002\_require\_login.sql:1
- Prior evidence (resolution) — Applied 2026-12-27 and verified: policies are authenticated only, anon cannot run the save function, sign-up is off.

### IR-85C29FB742B260E2 — A save that fails midway deletes the whole date's records

- Category — data-integrity
- Severity — Critical
- Status — Resolved
- Description — Saving deletes all records, then inserts new ones as a separate request.
- Evidence — Forced insert failure left 0 of 6 records. Forced delete failure still reported Attendance Updated!. After Phase 1: delete and member-read errors now stop the save and ticks are kept for retry; the transaction still needs Phase 2.
- Cause — No transaction; delete and member-read errors are ignored.
- Impact — A dropped connection loses the date; ignored delete errors can duplicate records.
- Recommendation — Save through one database function (transaction) with a unique (session\_id, member\_id) rule.
- First detected — 2026-12-27T11:28:48+00:00
- Last verified — 2026-12-27T14:59:25+00:00
- Location — src/services/attendanceService.js:45-64
- Prior evidence (prior observation) — Forced insert failure left 0 of 6 records. Forced delete failure still reported Attendance Updated!.
- Prior evidence (resolution) — save\_attendance function applied to the live database; tested on a local Postgres copy that a failure midway keeps the old records; the app calls it.

### IR-E3C2EDBC656C52DD — Saving before the date finishes loading wipes the saved attendance

- Category — data-integrity
- Severity — Critical
- Status — Resolved
- Description — Members and the Submit button are usable while the date's record is still loading.
- Evidence — With a 3 s delay, ticking one member and pressing Submit reduced six present to one.
- Cause — Submit is not disabled by isLoading.
- Impact — Silent loss on slow mobile data.
- Recommendation — Disable the list and Submit until the selected date has loaded successfully.
- First detected — 2026-12-27T11:28:48+00:00
- Last verified — 2026-12-27T11:41:17+00:00
- Location — src/pages/TakeAttendance/TakeAttendancePage.jsx:131-157
- Location — src/pages/TakeAttendance/TakeAttendancePage.jsx:315
- Prior evidence (resolution) — 3 s slow load: list hidden and Submit disabled until loaded.

### IR-3498AC0356921ADD — Double-clicking Submit creates two sessions for one date

- Category — data-integrity
- Severity — High
- Status — Resolved
- Description — The button never disables, and find-or-create is not safe when run twice.
- Evidence — Double click made 2 sessions. With two sessions the date opens as New Attendance and the next save made a third. This depends on the live database having no unique date rule.
- Cause — useMutation v5 has isPending, not isLoading; single() errors on duplicates are ignored; uniqueness is not enforced by the app.
- Impact — Duplicate history entries and a date that can no longer be edited.
- Recommendation — Use isPending and add a unique rule on attendance\_sessions.date after cleaning up duplicates.
- First detected — 2026-12-27T11:28:48+00:00
- Last verified — 2026-12-27T11:41:17+00:00
- Location — src/pages/TakeAttendance/TakeAttendancePage.jsx:131
- Location — src/pages/TakeAttendance/TakeAttendancePage.jsx:315
- Location — src/services/attendanceService.js:13-32
- Prior evidence (resolution) — Double click makes one session; a date that already has duplicates opens and saves into one of them. Two devices saving at once still needs the Phase 2 unique rule.

### IR-4171A18371483B20 — Failed page loads look like empty data

- Category — reliability
- Severity — High
- Status — Resolved
- Description — Pages ignore the query error state.
- Evidence — Forced 500s: Families said No families found, Dashboard showed dashes, Members and History were blank; a wrong history link said no members.
- Cause — isError is not used on any page.
- Impact — Users can think records are gone.
- Recommendation — Show a shared error message with a Retry button.
- First detected — 2026-12-27T11:28:48+00:00
- Last verified — 2026-12-27T11:41:17+00:00
- Location — src/pages/DashboardPage/DashboardPage.jsx:16-36
- Location — src/pages/MembersPage/MembersPage.jsx:35-38
- Location — src/pages/FamilyPage/FamilyPage.jsx:30-33
- Location — src/pages/HistoryPage/HistoryPage.jsx:16-19
- Location — src/pages/HistoryDetailPage/HistoryDetailPage.jsx:18-21
- Prior evidence (resolution) — Forced 500s on each page show a load error with Retry.

### IR-6BE7EA82D867524B — Returning to a date can show old ticks

- Category — data-integrity
- Severity — High
- Status — Resolved
- Description — The page copies cached data first and ignores the fresh result that arrives after it.
- Evidence — Changed a visited date to 6 present, as another device would; reopening it still showed 2.
- Cause — loadedDateStr is set from cached data and the effect then exits early.
- Impact — Saving can undo another person's attendance changes.
- Recommendation — Copy only freshly fetched data into the form.
- First detected — 2026-12-27T11:28:48+00:00
- Last verified — 2026-12-27T11:41:17+00:00
- Location — src/pages/TakeAttendance/TakeAttendancePage.jsx:50-78
- Prior evidence (resolution) — Revisiting a date after an outside change shows the new data.

### IR-A026D17FE9E1FD6E — Failed add, edit and delete actions show no message

- Category — reliability
- Severity — High
- Status — Resolved
- Description — Nothing tells the user that the action failed.
- Evidence — Forced failures on add member, delete family and delete session produced no popup.
- Cause — No onError on these mutations.
- Impact — Users believe a change was saved or removed when it was not.
- Recommendation — Add one shared error popup for all of them.
- First detected — 2026-12-27T11:28:48+00:00
- Last verified — 2026-12-27T11:41:17+00:00
- Location — src/pages/MembersPage/MembersPage.jsx:40-94
- Location — src/pages/FamilyPage/FamilyPage.jsx:35-79
- Location — src/pages/HistoryPage/HistoryPage.jsx:21-34
- Prior evidence (resolution) — Forced failures on add, delete family and delete session show an error popup.

### IR-13D3E63AFB29223A — Two families with the same name are merged

- Category — correctness
- Severity — Medium
- Status — Resolved
- Description — Attendance and History Detail group by family name instead of ID.
- Evidence — Two Santos families gave one card; its checkbox ticked members of both.
- Cause — family\_name is the grouping key.
- Impact — Members of the wrong family can be marked present.
- Recommendation — Group by family ID.
- First detected — 2026-12-27T11:28:48+00:00
- Last verified — 2026-12-27T11:41:17+00:00
- Location — src/pages/TakeAttendance/TakeAttendancePage.jsx:107-119
- Location — src/pages/HistoryDetailPage/HistoryDetailPage.jsx:33-46
- Prior evidence (resolution) — Two same-name families stay separate in attendance and history detail.

### IR-148AF1CA6BE760F2 — A new family does not appear on the Members page

- Category — functional
- Severity — Medium
- Status — Resolved
- Description — Families without members are always hidden there.
- Evidence — Added Lopez: saved, success shown, not listed on Members.
- Cause — The filter removes empty families even without a search.
- Impact — Looks like the save failed, which encourages duplicates.
- Recommendation — Show empty families when no search or category filter is active.
- First detected — 2026-12-27T11:28:48+00:00
- Last verified — 2026-12-27T11:41:17+00:00
- Location — src/pages/MembersPage/MembersPage.jsx:118-127
- Prior evidence (resolution) — A new empty family is listed on Members.

### IR-39FB22C5B4678109 — Blank and duplicate names are accepted

- Category — validation
- Severity — Medium
- Status — Resolved
- Description — A name of only spaces passes, and a second family with the same name is allowed.
- Evidence — Saved a family named with three spaces, and a second Santos.
- Cause — Only an empty string is checked.
- Impact — Unlabelled or confusing records.
- Recommendation — Trim names, reject blank ones, warn on an existing family name.
- First detected — 2026-12-27T11:28:48+00:00
- Last verified — 2026-12-27T11:41:17+00:00
- Location — src/pages/MembersPage/MembersPage.jsx:243-338
- Location — src/pages/FamilyPage/FamilyPage.jsx:198-243
- Location — src/services/membersService.js:14-61
- Prior evidence (resolution) — Blank names blocked, names trimmed, duplicate family name warns.

### IR-AA0B1DA8F1F9123A — Clean install fails and packages have known vulnerabilities

- Category — dependencies
- Severity — Medium
- Status — Resolved
- Description — npm ci rejects the lock file, and npm audit lists 15 vulnerable packages.
- Evidence — npm 11.17: Missing @emnapi packages. Audit: 2 critical, 10 high, 2 moderate, 1 low. Most concern build tools or server features this browser-only app does not use.
- Cause — Lock file out of sync and older versions.
- Impact — CI installs can fail; developer machines are exposed while running the dev server.
- Recommendation — Run npm install and npm audit fix, then retest.
- First detected — 2026-12-27T11:28:48+00:00
- Last verified — 2026-12-27T14:59:25+00:00
- Location — package-lock.json:1
- Location — package.json:12-37
- Prior evidence (resolution) — npm ci passes; npm audit fix left 0 vulnerabilities.

### IR-B583472E12ADDF86 — Unsaved ticks are lost without a warning

- Category — functional
- Severity — Medium
- Status — Resolved
- Description — Leaving the page or changing date drops the ticks.
- Evidence — Ticked two members, opened Members: no warning.
- Cause — No unsaved-changes check.
- Impact — Attendance must be taken again after a mis-tap.
- Recommendation — Ask for confirmation when there are unsaved changes.
- First detected — 2026-12-27T11:28:48+00:00
- Last verified — 2026-12-27T11:41:17+00:00
- Location — src/pages/TakeAttendance/TakeAttendancePage.jsx:69-78
- Prior evidence (resolution) — Menu, browser back, date change, logout and refresh warn; no warning without changes.

### IR-C1BBA00AEE1419BB — Logging out signs the account out on every device

- Category — functional
- Severity — Medium
- Status — Resolved
- Description — Logout uses the default global scope.
- Evidence — Captured request: POST logout?scope=global.
- Cause — signOut() is called without a scope.
- Impact — If helpers share one account, one logout ends everyone's session.
- Recommendation — Use signOut({ scope: 'local' }) unless signing out everywhere is intended.
- First detected — 2026-12-27T11:28:48+00:00
- Last verified — 2026-12-27T11:41:17+00:00
- Location — src/components/layout/Layout.jsx:59-62
- Prior evidence (resolution) — Logout request uses scope=local.

### IR-C3078184EFEEFEE4 — Double click or Enter creates duplicate members and families

- Category — data-integrity
- Severity — Medium
- Status — Resolved
- Description — Add buttons stay active while saving.
- Evidence — Double click made 2 identical members; pressing Enter twice made 2 families.
- Cause — No isPending guard.
- Impact — Duplicate people distort totals.
- Recommendation — Ignore submits while pending and disable the button.
- First detected — 2026-12-27T11:28:48+00:00
- Last verified — 2026-12-27T11:41:17+00:00
- Location — src/pages/MembersPage/MembersPage.jsx:40-58
- Location — src/pages/FamilyPage/FamilyPage.jsx:35-49
- Prior evidence (resolution) — Fast double clicks and double Enter add one record.

### IR-DA3F9AC432A4B662 — Attendance cannot be used by keyboard or screen reader

- Category — accessibility
- Severity — Medium
- Status — Resolved
- Description — Checkboxes are plain boxes, icon buttons lack names, and popups are not dialogs.
- Evidence — 0 checkbox roles, 0 focusable rows, 19 unnamed buttons on Members, 0 dialogs, Escape does not close popups. White on \#F9A825 is about 2:1 contrast.
- Cause — Clickable divs and missing labels.
- Impact — Some people cannot take attendance; text is hard to read.
- Recommendation — Use real checkboxes, labels, dialog behaviour and darker text on gold.
- First detected — 2026-12-27T11:28:48+00:00
- Last verified — 2026-12-27T13:43:08+00:00
- Location — src/pages/TakeAttendance/TakeAttendancePage.jsx:256-287
- Location — src/pages/MembersPage/MembersPage.jsx:200-233
- Location — src/components/layout/Layout.jsx:18-52
- Prior evidence (resolution) — Redesign: real checkboxes, named controls, native dialogs; quality tests at 360-1280 px check names, 44 px targets and contrast; keyboard-only attendance run passes. Not tried with an actual screen reader.

### IR-1D049D1A75CDE3C3 — Small screen, wording and PWA details

- Category — ui
- Severity — Low
- Status — Resolved
- Description — Minus icon marks people who were present; no message when a search finds nobody; login opens the dashboard instead of the requested page; email field is labelled Username; invalid family-name font size; icon is 480x480 but declared 192 and 512; Members modals ignore Enter; ThemeSwitcher.js is unused.
- Evidence — Observed in browser runs and screenshots, or read directly in source. After the redesign two items remain: login does not return to the requested page, and the 480x480 icon is declared as 192 and 512.
- Cause — Various small oversights.
- Impact — Minor confusion.
- Recommendation — Fix together in one polish pass.
- First detected — 2026-12-27T11:28:48+00:00
- Last verified — 2026-12-27T14:59:25+00:00
- Location — src/pages/HistoryDetailPage/HistoryDetailPage.jsx:112
- Location — src/pages/MembersPage/MembersPage.jsx:118-127
- Location — src/App.jsx:13-19
- Location — public/manifest.json:10-21
- Location — src/pages/LoginPage/LoginPage.jsx:51-59
- Location — src/pages/MembersPage/MemberPage.styled.js:1
- Prior evidence (prior observation) — Observed in browser runs and screenshots, or read directly in source.
- Prior evidence (resolution) — Login returns to the requested page (test); icons are real 192 and 512 files; other items fixed in the redesign.

### IR-6E64099EFC74CA32 — Lint check fails

- Category — maintainability
- Severity — Low
- Status — Resolved
- Description — One react-hooks/set-state-in-effect error.
- Evidence — eslint exit code 1, 1 problem.
- Cause — State copied inside an effect.
- Impact — Lint cannot be used as a release gate.
- Recommendation — Resolved by the same change as the stale date issue.
- First detected — 2026-12-27T11:28:48+00:00
- Last verified — 2026-12-27T11:41:17+00:00
- Location — src/pages/TakeAttendance/TakeAttendancePage.jsx:54
- Prior evidence (resolution) — eslint exit 0.

### IR-8E64FBAA99349D7B — Refresh calls use old syntax

- Category — maintainability
- Severity — Low
- Status — Resolved
- Description — An array is passed where v5 expects { queryKey }.
- Evidence — Request log: after a save, unrelated queries such as members were refetched too.
- Cause — v4 syntax with v5 installed.
- Impact — Extra data use now; correcting it carelessly would leave History stale.
- Recommendation — Use { queryKey } and include all-sessions and session-detail after saving.
- First detected — 2026-12-27T11:28:48+00:00
- Last verified — 2026-12-27T11:41:17+00:00
- Location — src/pages/TakeAttendance/TakeAttendancePage.jsx:74-77
- Location — src/pages/TakeAttendance/TakeAttendancePage.jsx:137-138
- Location — src/pages/MembersPage/MembersPage.jsx:43-90
- Location — src/pages/FamilyPage/FamilyPage.jsx:38-70
- Location — src/pages/HistoryPage/HistoryPage.jsx:24-25
- Prior evidence (resolution) — All calls use the v5 form; lint, build and flows pass.

## Review history

- 2026-12-27T14:59:26+00:00 · 550ca644-dbdc-4701-9d74-dc1d4f628a2e · verify · partial · All findings resolved in code and database. Not yet released or tried on a real phone.
- 2026-12-27T14:59:25+00:00 · 41c332d3-4344-4c8b-bac5-30bbaa6e9a46 · verify · partial · All findings resolved in code and database. Not yet released or tried on a real phone.
- 2026-12-27T13:43:08+00:00 · 80e02126-3543-4ac9-9d13-4d12a6db8862 · verify · partial · Accessibility finding resolved; small polish items, dependencies and the non-transactional save remain.
- 2026-12-27T11:41:17+00:00 · 871a2056-5572-420d-b2e8-9c2ae93d46fd · verify · partial · 15 findings resolved, 1 critical still in progress (save is not a transaction), 3 open.
- 2026-12-27T11:28:48+00:00 · 5b462ce6-23fa-4e7c-90c0-ac202e066086 · codebase · partial · 19 findings: 4 critical, 4 high, 8 medium, 3 low. Main flows work, but attendance can be lost and the installed app can go blank after a deploy. Partial because the live database was not reviewed.

<!-- implementation-review:v1
{"findings":[{"category":"deployment","cause":"Cache-first for the page with a cache name that never changes; vercel.json answers the missing old script with index.html.","description":"The service worker keeps the first index.html it saw and always serves it for `/`.","evidence":"Reproduced with two builds behind an SPA fallback server: the second visit to `/` still loaded the old script name, got HTML back, and rendered nothing, also after reload.","first_detected":"2026-12-27T11:28:48+00:00","history":[{"text":"Upgrade from the old service worker to the new release recovers; a later release is picked up at once; app shell opens offline.","type":"resolution"}],"id":"IR-029F6B2D72C5F013","impact":"Installed users (start_url `/`) can get a blank app after a release that changes the code.","key":"pwa-stale-cache-blank-app","last_verified":"2026-12-27T11:41:17+00:00","locations":["public/sw.js:1-26","vercel.json:1-8"],"recommendation":"Load pages network-first with the cache only as offline fallback, bump the cache name so stuck devices recover.","severity":"Critical","status":"Resolved","title":"App opens to a blank screen after a new deployment"},{"category":"data-integrity","cause":"getTodaySession returns null for every error, not only for no rows.","description":"Any error while loading a date is returned as `null`, which the page treats as no attendance yet.","evidence":"Six present; load returned 500; page showed New Attendance; ticking one member and saving left one present.","first_detected":"2026-12-27T11:28:48+00:00","history":[{"text":"Forced 500 on load: error with Retry, Submit disabled, records unchanged, Retry restores ticks.","type":"resolution"}],"id":"IR-082476E895C2DF05","impact":"Silent loss of a date's saved attendance on a bad connection.","key":"attendance-load-error-overwrites","last_verified":"2026-12-27T11:41:17+00:00","locations":["src/services/attendanceService.js:34-43","src/pages/TakeAttendance/TakeAttendancePage.jsx:44-67"],"recommendation":"Use maybeSingle(), throw real errors, show a retry message and block saving.","severity":"Critical","status":"Resolved","title":"A failed load looks like a new day, and saving wipes the saved attendance"},{"category":"data-integrity","cause":"Submit is not disabled by isLoading.","description":"Members and the Submit button are usable while the date's record is still loading.","evidence":"With a 3 s delay, ticking one member and pressing Submit reduced six present to one.","first_detected":"2026-12-27T11:28:48+00:00","history":[{"text":"3 s slow load: list hidden and Submit disabled until loaded.","type":"resolution"}],"id":"IR-E3C2EDBC656C52DD","impact":"Silent loss on slow mobile data.","key":"attendance-save-before-load","last_verified":"2026-12-27T11:41:17+00:00","locations":["src/pages/TakeAttendance/TakeAttendancePage.jsx:131-157","src/pages/TakeAttendance/TakeAttendancePage.jsx:315"],"recommendation":"Disable the list and Submit until the selected date has loaded successfully.","severity":"Critical","status":"Resolved","title":"Saving before the date finishes loading wipes the saved attendance"},{"category":"data-integrity","cause":"No transaction; delete and member-read errors are ignored.","description":"Saving deletes all records, then inserts new ones as a separate request.","evidence":"Forced insert failure left 0 of 6 records. Forced delete failure still reported Attendance Updated!. After Phase 1: delete and member-read errors now stop the save and ticks are kept for retry; the transaction still needs Phase 2.","first_detected":"2026-12-27T11:28:48+00:00","history":[{"text":"Forced insert failure left 0 of 6 records. Forced delete failure still reported Attendance Updated!.","type":"prior observation"},{"text":"save_attendance function applied to the live database; tested on a local Postgres copy that a failure midway keeps the old records; the app calls it.","type":"resolution"}],"id":"IR-85C29FB742B260E2","impact":"A dropped connection loses the date; ignored delete errors can duplicate records.","key":"attendance-save-not-atomic","last_verified":"2026-12-27T14:59:25+00:00","locations":["src/services/attendanceService.js:45-64"],"recommendation":"Save through one database function (transaction) with a unique (session_id, member_id) rule.","severity":"Critical","status":"Resolved","title":"A save that fails midway deletes the whole date's records"},{"category":"data-integrity","cause":"useMutation v5 has isPending, not isLoading; single() errors on duplicates are ignored; uniqueness is not enforced by the app.","description":"The button never disables, and find-or-create is not safe when run twice.","evidence":"Double click made 2 sessions. With two sessions the date opens as New Attendance and the next save made a third. This depends on the live database having no unique date rule.","first_detected":"2026-12-27T11:28:48+00:00","history":[{"text":"Double click makes one session; a date that already has duplicates opens and saves into one of them. Two devices saving at once still needs the Phase 2 unique rule.","type":"resolution"}],"id":"IR-3498AC0356921ADD","impact":"Duplicate history entries and a date that can no longer be edited.","key":"attendance-double-submit-duplicate-session","last_verified":"2026-12-27T11:41:17+00:00","locations":["src/pages/TakeAttendance/TakeAttendancePage.jsx:131","src/pages/TakeAttendance/TakeAttendancePage.jsx:315","src/services/attendanceService.js:13-32"],"recommendation":"Use isPending and add a unique rule on attendance_sessions.date after cleaning up duplicates.","severity":"High","status":"Resolved","title":"Double-clicking Submit creates two sessions for one date"},{"category":"data-integrity","cause":"loadedDateStr is set from cached data and the effect then exits early.","description":"The page copies cached data first and ignores the fresh result that arrives after it.","evidence":"Changed a visited date to 6 present, as another device would; reopening it still showed 2.","first_detected":"2026-12-27T11:28:48+00:00","history":[{"text":"Revisiting a date after an outside change shows the new data.","type":"resolution"}],"id":"IR-6BE7EA82D867524B","impact":"Saving can undo another person's attendance changes.","key":"attendance-stale-date-cache","last_verified":"2026-12-27T11:41:17+00:00","locations":["src/pages/TakeAttendance/TakeAttendancePage.jsx:50-78"],"recommendation":"Copy only freshly fetched data into the form.","severity":"High","status":"Resolved","title":"Returning to a date can show old ticks"},{"category":"reliability","cause":"No onError on these mutations.","description":"Nothing tells the user that the action failed.","evidence":"Forced failures on add member, delete family and delete session produced no popup.","first_detected":"2026-12-27T11:28:48+00:00","history":[{"text":"Forced failures on add, delete family and delete session show an error popup.","type":"resolution"}],"id":"IR-A026D17FE9E1FD6E","impact":"Users believe a change was saved or removed when it was not.","key":"mutations-silent-failure","last_verified":"2026-12-27T11:41:17+00:00","locations":["src/pages/MembersPage/MembersPage.jsx:40-94","src/pages/FamilyPage/FamilyPage.jsx:35-79","src/pages/HistoryPage/HistoryPage.jsx:21-34"],"recommendation":"Add one shared error popup for all of them.","severity":"High","status":"Resolved","title":"Failed add, edit and delete actions show no message"},{"category":"reliability","cause":"isError is not used on any page.","description":"Pages ignore the query error state.","evidence":"Forced 500s: Families said No families found, Dashboard showed dashes, Members and History were blank; a wrong history link said no members.","first_detected":"2026-12-27T11:28:48+00:00","history":[{"text":"Forced 500s on each page show a load error with Retry.","type":"resolution"}],"id":"IR-4171A18371483B20","impact":"Users can think records are gone.","key":"queries-error-as-empty","last_verified":"2026-12-27T11:41:17+00:00","locations":["src/pages/DashboardPage/DashboardPage.jsx:16-36","src/pages/MembersPage/MembersPage.jsx:35-38","src/pages/FamilyPage/FamilyPage.jsx:30-33","src/pages/HistoryPage/HistoryPage.jsx:16-19","src/pages/HistoryDetailPage/HistoryDetailPage.jsx:18-21"],"recommendation":"Show a shared error message with a Retry button.","severity":"High","status":"Resolved","title":"Failed page loads look like empty data"},{"category":"data-integrity","cause":"No isPending guard.","description":"Add buttons stay active while saving.","evidence":"Double click made 2 identical members; pressing Enter twice made 2 families.","first_detected":"2026-12-27T11:28:48+00:00","history":[{"text":"Fast double clicks and double Enter add one record.","type":"resolution"}],"id":"IR-C3078184EFEEFEE4","impact":"Duplicate people distort totals.","key":"forms-double-submit","last_verified":"2026-12-27T11:41:17+00:00","locations":["src/pages/MembersPage/MembersPage.jsx:40-58","src/pages/FamilyPage/FamilyPage.jsx:35-49"],"recommendation":"Ignore submits while pending and disable the button.","severity":"Medium","status":"Resolved","title":"Double click or Enter creates duplicate members and families"},{"category":"validation","cause":"Only an empty string is checked.","description":"A name of only spaces passes, and a second family with the same name is allowed.","evidence":"Saved a family named with three spaces, and a second Santos.","first_detected":"2026-12-27T11:28:48+00:00","history":[{"text":"Blank names blocked, names trimmed, duplicate family name warns.","type":"resolution"}],"id":"IR-39FB22C5B4678109","impact":"Unlabelled or confusing records.","key":"names-not-validated","last_verified":"2026-12-27T11:41:17+00:00","locations":["src/pages/MembersPage/MembersPage.jsx:243-338","src/pages/FamilyPage/FamilyPage.jsx:198-243","src/services/membersService.js:14-61"],"recommendation":"Trim names, reject blank ones, warn on an existing family name.","severity":"Medium","status":"Resolved","title":"Blank and duplicate names are accepted"},{"category":"correctness","cause":"family_name is the grouping key.","description":"Attendance and History Detail group by family name instead of ID.","evidence":"Two Santos families gave one card; its checkbox ticked members of both.","first_detected":"2026-12-27T11:28:48+00:00","history":[{"text":"Two same-name families stay separate in attendance and history detail.","type":"resolution"}],"id":"IR-13D3E63AFB29223A","impact":"Members of the wrong family can be marked present.","key":"families-merged-by-name","last_verified":"2026-12-27T11:41:17+00:00","locations":["src/pages/TakeAttendance/TakeAttendancePage.jsx:107-119","src/pages/HistoryDetailPage/HistoryDetailPage.jsx:33-46"],"recommendation":"Group by family ID.","severity":"Medium","status":"Resolved","title":"Two families with the same name are merged"},{"category":"functional","cause":"The filter removes empty families even without a search.","description":"Families without members are always hidden there.","evidence":"Added Lopez: saved, success shown, not listed on Members.","first_detected":"2026-12-27T11:28:48+00:00","history":[{"text":"A new empty family is listed on Members.","type":"resolution"}],"id":"IR-148AF1CA6BE760F2","impact":"Looks like the save failed, which encourages duplicates.","key":"empty-family-hidden","last_verified":"2026-12-27T11:41:17+00:00","locations":["src/pages/MembersPage/MembersPage.jsx:118-127"],"recommendation":"Show empty families when no search or category filter is active.","severity":"Medium","status":"Resolved","title":"A new family does not appear on the Members page"},{"category":"functional","cause":"signOut() is called without a scope.","description":"Logout uses the default global scope.","evidence":"Captured request: POST logout?scope=global.","first_detected":"2026-12-27T11:28:48+00:00","history":[{"text":"Logout request uses scope=local.","type":"resolution"}],"id":"IR-C1BBA00AEE1419BB","impact":"If helpers share one account, one logout ends everyone's session.","key":"logout-all-devices","last_verified":"2026-12-27T11:41:17+00:00","locations":["src/components/layout/Layout.jsx:59-62"],"recommendation":"Use signOut({ scope: 'local' }) unless signing out everywhere is intended.","severity":"Medium","status":"Resolved","title":"Logging out signs the account out on every device"},{"category":"functional","cause":"No unsaved-changes check.","description":"Leaving the page or changing date drops the ticks.","evidence":"Ticked two members, opened Members: no warning.","first_detected":"2026-12-27T11:28:48+00:00","history":[{"text":"Menu, browser back, date change, logout and refresh warn; no warning without changes.","type":"resolution"}],"id":"IR-B583472E12ADDF86","impact":"Attendance must be taken again after a mis-tap.","key":"unsaved-attendance-lost","last_verified":"2026-12-27T11:41:17+00:00","locations":["src/pages/TakeAttendance/TakeAttendancePage.jsx:69-78"],"recommendation":"Ask for confirmation when there are unsaved changes.","severity":"Medium","status":"Resolved","title":"Unsaved ticks are lost without a warning"},{"category":"accessibility","cause":"Clickable divs and missing labels.","description":"Checkboxes are plain boxes, icon buttons lack names, and popups are not dialogs.","evidence":"0 checkbox roles, 0 focusable rows, 19 unnamed buttons on Members, 0 dialogs, Escape does not close popups. White on #F9A825 is about 2:1 contrast.","first_detected":"2026-12-27T11:28:48+00:00","history":[{"text":"Redesign: real checkboxes, named controls, native dialogs; quality tests at 360-1280 px check names, 44 px targets and contrast; keyboard-only attendance run passes. Not tried with an actual screen reader.","type":"resolution"}],"id":"IR-DA3F9AC432A4B662","impact":"Some people cannot take attendance; text is hard to read.","key":"keyboard-screenreader-access","last_verified":"2026-12-27T13:43:08+00:00","locations":["src/pages/TakeAttendance/TakeAttendancePage.jsx:256-287","src/pages/MembersPage/MembersPage.jsx:200-233","src/components/layout/Layout.jsx:18-52"],"recommendation":"Use real checkboxes, labels, dialog behaviour and darker text on gold.","severity":"Medium","status":"Resolved","title":"Attendance cannot be used by keyboard or screen reader"},{"category":"dependencies","cause":"Lock file out of sync and older versions.","description":"npm ci rejects the lock file, and npm audit lists 15 vulnerable packages.","evidence":"npm 11.17: Missing @emnapi packages. Audit: 2 critical, 10 high, 2 moderate, 1 low. Most concern build tools or server features this browser-only app does not use.","first_detected":"2026-12-27T11:28:48+00:00","history":[{"text":"npm ci passes; npm audit fix left 0 vulnerabilities.","type":"resolution"}],"id":"IR-AA0B1DA8F1F9123A","impact":"CI installs can fail; developer machines are exposed while running the dev server.","key":"dependency-lock-and-advisories","last_verified":"2026-12-27T14:59:25+00:00","locations":["package-lock.json:1","package.json:12-37"],"recommendation":"Run npm install and npm audit fix, then retest.","severity":"Medium","status":"Resolved","title":"Clean install fails and packages have known vulnerabilities"},{"category":"maintainability","cause":"v4 syntax with v5 installed.","description":"An array is passed where v5 expects { queryKey }.","evidence":"Request log: after a save, unrelated queries such as members were refetched too.","first_detected":"2026-12-27T11:28:48+00:00","history":[{"text":"All calls use the v5 form; lint, build and flows pass.","type":"resolution"}],"id":"IR-8E64FBAA99349D7B","impact":"Extra data use now; correcting it carelessly would leave History stale.","key":"query-invalidation-v4-syntax","last_verified":"2026-12-27T11:41:17+00:00","locations":["src/pages/TakeAttendance/TakeAttendancePage.jsx:74-77","src/pages/TakeAttendance/TakeAttendancePage.jsx:137-138","src/pages/MembersPage/MembersPage.jsx:43-90","src/pages/FamilyPage/FamilyPage.jsx:38-70","src/pages/HistoryPage/HistoryPage.jsx:24-25"],"recommendation":"Use { queryKey } and include all-sessions and session-detail after saving.","severity":"Low","status":"Resolved","title":"Refresh calls use old syntax"},{"category":"maintainability","cause":"State copied inside an effect.","description":"One react-hooks/set-state-in-effect error.","evidence":"eslint exit code 1, 1 problem.","first_detected":"2026-12-27T11:28:48+00:00","history":[{"text":"eslint exit 0.","type":"resolution"}],"id":"IR-6E64099EFC74CA32","impact":"Lint cannot be used as a release gate.","key":"lint-fails","last_verified":"2026-12-27T11:41:17+00:00","locations":["src/pages/TakeAttendance/TakeAttendancePage.jsx:54"],"recommendation":"Resolved by the same change as the stale date issue.","severity":"Low","status":"Resolved","title":"Lint check fails"},{"category":"ui","cause":"Various small oversights.","description":"Minus icon marks people who were present; no message when a search finds nobody; login opens the dashboard instead of the requested page; email field is labelled Username; invalid family-name font size; icon is 480x480 but declared 192 and 512; Members modals ignore Enter; ThemeSwitcher.js is unused.","evidence":"Observed in browser runs and screenshots, or read directly in source. After the redesign two items remain: login does not return to the requested page, and the 480x480 icon is declared as 192 and 512.","first_detected":"2026-12-27T11:28:48+00:00","history":[{"text":"Observed in browser runs and screenshots, or read directly in source.","type":"prior observation"},{"text":"Login returns to the requested page (test); icons are real 192 and 512 files; other items fixed in the redesign.","type":"resolution"}],"id":"IR-1D049D1A75CDE3C3","impact":"Minor confusion.","key":"ui-polish","last_verified":"2026-12-27T14:59:25+00:00","locations":["src/pages/HistoryDetailPage/HistoryDetailPage.jsx:112","src/pages/MembersPage/MembersPage.jsx:118-127","src/App.jsx:13-19","public/manifest.json:10-21","src/pages/LoginPage/LoginPage.jsx:51-59","src/pages/MembersPage/MemberPage.styled.js:1"],"recommendation":"Fix together in one polish pass.","severity":"Low","status":"Resolved","title":"Small screen, wording and PWA details"},{"category":"security","cause":"Permissive policies.","description":"Row security allowed everything to the public role and public sign-up was on.","evidence":"Live policies showed 'Allow all' for public.","first_detected":"2026-12-27T14:59:25+00:00","history":[{"text":"Applied 2026-12-27 and verified: policies are authenticated only, anon cannot run the save function, sign-up is off.","type":"resolution"}],"id":"IR-427825C2250EDA81","impact":"Member data could be read or destroyed without logging in.","key":"database-open-without-login","last_verified":"2026-12-27T14:59:26+00:00","locations":["supabase/migrations/20261227000002_require_login.sql:1"],"recommendation":"Login-only policies and sign-up off.","severity":"Critical","status":"Resolved","title":"Anyone with the public key could read and delete all data"}],"history":[{"branch":"feature/offline","commit":"HEAD","coverage":["Offline sync, redesigned screens"],"id":"550ca644-dbdc-4701-9d74-dc1d4f628a2e","limitations":["Real phones, iPhone, screen readers and the deployed site not tested. Offline sync not exercised against the live database."],"mode":"verify","outcome":"partial","priorities":["Phone test on a preview, then release"],"scope":"Offline mode, database hardening and leftovers on feature/offline","skills":["implementation-review: guidance"],"summary":"All findings resolved in code and database. Not yet released or tried on a real phone.","timestamp":"2026-12-27T14:59:26+00:00","validation":["eslint: passed","Playwright with simulated Supabase: 56 passed","npm audit: 0 vulnerabilities","SQL tested on local Postgres"],"worktree":"primary checkout"},{"branch":"feature/offline","commit":"HEAD","coverage":["Offline sync, redesigned screens"],"id":"41c332d3-4344-4c8b-bac5-30bbaa6e9a46","limitations":["Real phones, iPhone, screen readers and the deployed site not tested. Offline sync not exercised against the live database."],"mode":"verify","outcome":"partial","priorities":["Phone test on a preview, then release"],"scope":"Offline mode, database hardening and leftovers on feature/offline","skills":["implementation-review: guidance"],"summary":"All findings resolved in code and database. Not yet released or tried on a real phone.","timestamp":"2026-12-27T14:59:25+00:00","validation":["eslint: passed","Playwright with simulated Supabase: 56 passed","npm audit: 0 vulnerabilities","SQL tested on local Postgres"],"worktree":"primary checkout"},{"branch":"redesign/app-ui","commit":"HEAD","coverage":["All redesigned screens"],"id":"80e02126-3543-4ac9-9d13-4d12a6db8862","limitations":["Live database, Vercel deployment, real phones and screen readers not tested."],"mode":"verify","outcome":"partial","priorities":["Phone test, then release","Database transaction (fix plan Phase 2)"],"scope":"App redesign on branch redesign/app-ui","skills":["implementation-review: guidance"],"summary":"Accessibility finding resolved; small polish items, dependencies and the non-transactional save remain.","timestamp":"2026-12-27T13:43:08+00:00","validation":["eslint: passed","Playwright with simulated Supabase: 41 passed"],"worktree":"primary checkout"},{"branch":"main","commit":"347d384","coverage":["Every Phase 1 and Phase 3 finding rechecked"],"id":"871a2056-5572-420d-b2e8-9c2ae93d46fd","limitations":["Simulated backend; live database, RLS and live Vercel site not checked. Not tested on iPhone or Safari."],"mode":"verify","outcome":"partial","priorities":["Phase 2: database transaction, unique rules, RLS check","Then dependencies and usability"],"scope":"Phase 1 and 3 fixes, uncommitted working tree","skills":["implementation-review: guidance"],"summary":"15 findings resolved, 1 critical still in progress (save is not a transaction), 3 open.","timestamp":"2026-12-27T11:41:17+00:00","validation":["eslint: passed","vite build: passed","Playwright with simulated Supabase: all end-to-end checks passed, main flows also on the dev server","360 px: no horizontal overflow"],"worktree":"primary checkout"},{"branch":"main","commit":"347d384","coverage":["All source, service, route, style, PWA and deployment files","Login, dashboard, attendance, members, families, history, detail, logout, app update"],"id":"5b462ce6-23fa-4e7c-90c0-ac202e066086","limitations":["The backend was simulated. Live tables, unique rules, delete cascades and RLS access policies were not checked; the public key makes RLS the only data protection.","Deleting a member may erase their past attendance and change old totals; this depends on the live cascade setting.","Vercel behaviour was simulated, not tested on the live site. Not tested on iPhone or Safari."],"mode":"codebase","outcome":"partial","priorities":["Fix the blank app and the attendance-loss issues first","Confirm live database rules and RLS","Then error messages, duplicates, usability"],"scope":"Whole codebase at HEAD plus uncommitted documentation; no comparison base","skills":["implementation-review: invoked","systematic-debugging, code-review: skipped; ordinary review used (fallback)"],"summary":"19 findings: 4 critical, 4 high, 8 medium, 3 low. Main flows work, but attendance can be lost and the installed app can go blank after a deploy. Partial because the live database was not reviewed.","timestamp":"2026-12-27T11:28:48+00:00","validation":["npm ci: failed, lock file out of sync","npm install in an isolated copy: passed","eslint: failed, 1 error","vite build: passed, one 849 kB script","Browser tests with Playwright and a simulated Supabase: all seven screens, desktop and 360 px, success and failure paths"],"worktree":"primary checkout"}]}
-->
