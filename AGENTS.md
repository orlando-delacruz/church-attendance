# Agent guide: church-attendance

Read this first, then open only the files your task touches. Do not scan the whole codebase.
Update this file when routes, tables, query keys or the folder layout change.

## Project

Sabbath School attendance tracker, installable as a PWA.
React 19 + Vite, plain JavaScript (no TypeScript), styled-components, TanStack Query v5, react-router 7, Supabase (auth and database), zustand, sweetalert2, react-datepicker, date-fns. Hosted on Vercel (`vercel.json` rewrites every path to `index.html`).

## Commands

- `npm install`
- `npm run dev`, `npm run build`, `npm run preview`
- `npm run lint`
- `npm run test:e2e` runs the browser tests in `tests/e2e/` against a simulated database (never the live one). First time on a computer: `npx playwright install chromium`.

Needs `.env` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Never commit it or print its values.

## Where things are

Pages are in `src/pages/<Folder>/`, each with an `index.js` re-export. Routes and the session check are in `src/App.jsx`. Unknown paths show Home; `/families` forwards to `/members`.

| Route | Files in the folder | Data from | Query keys |
| --- | --- | --- | --- |
| `/login` | `LoginPage/` | `stores/authStore.js` | none |
| `/dashboard` | `DashboardPage/` | `services/historyService.js` | `recent-sessions` |
| `/attendance/take` (`?date=yyyy-MM-dd`, `?group=` id or `none`) | `TakeAttendance/`: page, `FolderList` (used once a group exists), `CalendarSheet`, `SavedScreen` | `services/attendanceService.js`, `groupsService.js` | `members`, `groups`, `today-session` + date, `all-sessions` (calendar) |
| `/members` (People) | `MembersPage/`: page, `PeopleTable` (900px and wider), `PersonSheet`, `FamilySheet` | `services/membersService.js` | `families`, `groups` |
| `/groups`, `/groups/:groupId` (under People; `none` = no group) | `GroupsPage/`: page, `GroupView`, `GroupSheet`, `PositionSheet`, `ChooseSheet` | `services/groupsService.js` | `groups` |
| `/categories` (under People) | `CategoriesPage/`: page, `CategorySheet`, `MoveSheet` | `services/categoriesService.js` | `categories` |
| `/history` | `HistoryPage/` | `services/historyService.js` | `all-sessions` |
| `/history/:sessionId` (the date) | `HistoryDetailPage/`: page, `ByGroup` | `services/historyService.js` | `session-detail` + id |
| `/account` | `AccountPage/`: page, `SyncCard`, `HelpSheets` | `context/UserContext.js`, `lib/offline/` | none |

Shared code, all under `src/`:

| Need | File |
| --- | --- |
| Bottom bar (phone) and side bar (wide) | `components/layout/Layout.jsx` |
| Green page header, body, grid, card | `components/layout/Page.jsx`, `Page.styled.js` |
| Families / Groups / Categories switch | `components/PeopleTabs.jsx` |
| Category colors, icons, defaults; the list in screens | `lib/categories.js`, `lib/useCategories.js` |
| Save mutation with the success popup | `lib/useSave.js` |
| Shrinking a chosen photo | `lib/photo.js` |
| Buttons, fields, chips, tiles, rows, sheets, empty and loading states, icons | `components/ui/` |
| Logo, church illustration, list of saved dates | `components/Logo.jsx`, `Scene.jsx`, `SessionList.jsx` |
| "Could not load" with Try again | `components/LoadError.jsx` |
| Popups: error, success, delete, unsaved, duplicate name, leaving a position | `lib/dialogs.js` |
| Unsaved attendance warning | `lib/useUnsavedGuard.js` |
| PDF reports (loaded only on export) | `lib/pdf.js`, `HistoryPage/ExportSheet.jsx` |
| Install offer and banner | `lib/install.js`, `components/InstallPrompt.jsx` |
| Dates and totals | `lib/format.js` |
| Colors, fonts, popup styles | `themes/themes.js`, `themes/GlobalStyle.js` |
| App entry, QueryClient, shared error popup, service worker | `main.jsx` |

`api/keep-alive.js` runs daily by Vercel Cron (`vercel.json`) so the free Supabase project is not paused.

PWA files: `public/sw.js`, `public/manifest.json`, `index.html`.

## Offline (how data flows)

Screens never call Supabase for data. They call `services/*`, which use `lib/offline/`:

| File | Job |
| --- | --- |
| `store.js` | IndexedDB: the phone's copy and the waiting list, in one record |
| `apply.js` | Applies one change to the copy, mirroring the database |
| `sync.js` | Sends changes in order, then downloads everything; `localData()` and `change()` |

- A new kind of change needs an entry in `apply.js`, `send` in `sync.js`, and `describe` in `AccountPage/SyncCard.jsx`. Sending it twice must be safe.
- A session's id on the phone is its date. New people, families, groups and positions get their `uuid` on the phone.
- Group photos are stored as small JPEG data URLs; a download fetches one only when `photo_version` changed.
- A copy stored by a release without groups has no `groups`, `positions` or `photos`; `apply.js` fills them in.
- No answer, 5xx, 401, 408 or 429 keeps a change waiting. Other errors are refusals shown to the user.
- React Query must keep `networkMode: 'always'`, or it pauses without internet.
- Logout clears the phone and needs internet.

## Data model

The first four tables were checked against the live database on 2026-12-27. The group and category tables are from `20261228000001_groups.sql` and `20261229000001_categories.sql`, **not yet run on the live database**; remove this note once it is. All IDs are `uuid` except `categories.id`.

| Table | Columns used |
| --- | --- |
| `families` | `id`, `family_name` |
| `members` | `id`, `family_id`, `name`, `category` (a `categories.id`), `group_id` (may be empty) |
| `categories` | `id` (text; the first three are `Adult`, `Youth`, `Children`), `name`, `plural`, `color`, `icon`, `sort` |
| `groups` | `id`, `name`, `photo_version` |
| `group_photos` | `group_id`, `data` |
| `positions` | `id`, `group_id`, `name` |
| `position_holders` | `position_id`, `member_id` (unique pair) |
| `attendance_sessions` | `id`, `date` (unique) |
| `attendance_records` | `session_id`, `member_id`, `present` (unique per session and member) |

Deleting a family deletes its members; deleting a member or session deletes its records.
Deleting a group deletes its positions and photo; its people stay without a group. Changing a person's group removes their positions in the old one (a trigger).
The app calls `save_position`, `set_group_members`, `save_group_photo`, `delete_category` and `sort_categories`. Reports use the group a person is in now.
Only logged-in accounts can read or change data, and public sign-up is off.
The app saves a date with `save_attendance(p_date, p_present_ids)`, all at once.
Database changes are in `supabase/migrations/`, the undo script in `supabase/rollback/`.

## Conventions

- Page styles live in a sibling `*.styled.js`, imported as `import * as S from './X.styled'`. Style-only props start with `$`.
- Build from `components/ui/` and theme colors. `primary` is deep green, `accent` is gold (never with white text on it). Add new shared pieces to `tests/ui/gallery.jsx`.
- Data: `useQuery` + `Skeleton` while loading + `LoadError` when the first download fails; `useMutation` + `invalidateQueries`. Mutation errors are shown once for the whole app in `main.jsx`.
- Member or family changes call `invalidateQueries()` with no key, because every screen depends on them.
- To block repeat submits, check `queryClient.isMutating()` in the handler; `isPending` updates a moment late.
- The router is a data router; the unsaved warning needs it.
- `index.html` shows a splash and repairs a failed load (clears stored files, never IndexedDB); `ErrorBoundary` catches drawing errors. `vercel.json` must not rewrite `/assets/`.
- Lists are A to Z by family, then name. Group folders are A to Z by name.
- On screen, "Category" is the user's list (Adult, Youth, Child, ...) and "Group" is a named group.
- `public/sw.js` stores the whole release at install; `vite.config.js` gives it the file list. Network first with a 3 second limit for pages, stored copy for hashed `/assets/`.
- The logged-in user is remembered in `lib/session.js` so the app opens offline. Only `SIGNED_OUT` logs out.
- `lib/supabase.js` limits data requests to 10 seconds and fails those without a login, instead of letting RLS return empty lists.
- Parse stored dates as `new Date(date + 'T00:00:00')` to avoid time zone shifts.
- All app text is simple English. The category id `Children` shows as "Child" for one person.
- `tests/e2e/quality.spec.js` checks every screen: 13 px minimum text, 44 px targets, contrast, names.
- Indentation and quote style differ between files. Match the file you are editing.

## Known issues (not fixed)

Do not fix these unless asked. Remove an entry once it is fixed.

1. One person at a time is assumed: two phones changing the same date offline, the one sent last wins.
2. Work not yet sent exists only on that phone. Sending happens only while the app is open.
3. A "saved" popup can be hidden behind a form sheet opened within a moment of it.

Details: `docs/review/`, `docs/offline-plan.md`.
