# Agent guide: church-attendance

Read this first, then open only the files your task touches. Do not scan the whole codebase.
Update this file when routes, tables, query keys or the folder layout change.

## Project

Sabbath School attendance tracker, installable as a PWA.
React 19 + Vite, plain JavaScript (no TypeScript), styled-components, TanStack Query v5, react-router 7, Supabase (auth and database), zustand, sweetalert2, Iconify, react-datepicker, date-fns. Hosted on Vercel (`vercel.json` rewrites every path to `index.html`).

## Commands

- `npm install`
- `npm run dev`, `npm run build`, `npm run preview`
- `npm run lint`
- `npm run test:e2e` runs the browser tests in `tests/e2e/` against a simulated database (never the live one). First time on a computer: `npx playwright install chromium`.

Needs `.env` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Never commit it or print its values.

## Where things are

Pages are in `src/pages/<Folder>/`. Each folder has the page, its styles and an `index.js` re-export.
Routes and the session check are in `src/App.jsx`. Unknown paths show the dashboard.

| Route | Folder (page / styles) | Data from | Query keys |
| --- | --- | --- | --- |
| `/login` | `LoginPage/` (`LoginPage.jsx` / `LoginPage.styled.js`) | `stores/authStore.js` | none |
| `/dashboard` | `DashboardPage/` (`DashboardPage.jsx` / `DashboardPage.styled.js`) | Supabase call inside the page | `recent-sessions` |
| `/attendance/take` | `TakeAttendance/` (`TakeAttendancePage.jsx` / `TakeAttendancePage.styled.js`) | `services/attendanceService.js` | `members`, `today-session` + date |
| `/members` | `MembersPage/` (`MembersPage.jsx` / `MemberPage.styled.js`) | `services/membersService.js` | `families` |
| `/families` | `FamilyPage/` (`FamilyPage.jsx` / `FamilyPage.styled.js`) | `services/membersService.js` | `families` |
| `/history` | `HistoryPage/` (`HistoryPage.jsx` / `HistoryPage.styled.js`) | `services/historyService.js` | `all-sessions` |
| `/history/:sessionId` | `HistoryDetailPage/` (`HistoryDetailPage.jsx` / `HistoryDetail.styled.js`) | `services/historyService.js` | `session-detail` + id |

Shared code, all under `src/`:

| Need | File |
| --- | --- |
| Sidebar, mobile top bar, nav links, logout | `components/layout/Layout.jsx`, `Layout.styled.js` |
| Spinners (`LoadingSpinner`, `FullPageLoader`) | `components/loading/loading.jsx` |
| "Could not load" message with Retry | `components/LoadError.jsx` |
| Popups: error, success, delete, discard, duplicate name | `lib/dialogs.js` |
| Redesign pieces (Button, TextField, SearchField, GroupChips, GroupTiles, PersonAvatar, FamilyCard, DateTile, BottomSheet, EmptyState, Skeleton, Icon) | `components/ui/` |
| Group names, icons and colors | `lib/groups.js` |
| Date formatting and totals | `lib/format.js` |
| Unsaved attendance warning | `lib/useUnsavedGuard.js` |
| "Install app" banner | `components/InstallPrompt.jsx` |
| Colors, fonts, breakpoints | `themes/themes.js`, `themes/GlobalStyle.js`, `context/ThemeContext.jsx` |
| Dashboard stat card config | `data/dashboardData.js` |
| Supabase client | `lib/supabase.js` |
| App entry, QueryClient, service worker registration | `main.jsx` |

PWA files: `public/sw.js`, `public/manifest.json`, `index.html`.

The signed-in user is held in `App.jsx` state. `authStore.js` is only used by the login page.

## Data model

Inferred from the queries. The repo has no schema, migrations or RLS policies, so check Supabase before relying on any of this.

| Table | Columns used |
| --- | --- |
| `families` | `id`, `family_name` |
| `members` | `id`, `family_id`, `name`, `category` (`Youth`, `Adult`, `Children`) |
| `attendance_sessions` | `id`, `date` (`yyyy-MM-dd`, meant to be one per date; duplicates can exist, the app uses the fullest) |
| `attendance_records` | `session_id`, `member_id`, `present` |

The UI says deleting a family removes its members. Database cascades and RLS are not verified.

## Conventions

- Styles live in a sibling `*.styled.js`, imported as `import * as S from './X.styled'`. Style-only props start with `$`.
- Server data: `useQuery` + `LoadError` when it fails; `useMutation` + `invalidateQueries({ queryKey })` + a `Swal` toast. Mutation errors are shown once for the whole app in `main.jsx`.
- Member or family changes call `invalidateQueries()` with no key, because every screen depends on them.
- To block repeat submits, check `queryClient.isMutating()` in the handler; `isPending` updates a moment late.
- The router is a data router (`createBrowserRouter` in `App.jsx`); the unsaved warning needs it.
- `public/sw.js`: network first for pages, cache first for hashed `/assets/`.
- Every page except login wraps itself in `Layout`.
- Parse stored dates as `new Date(date + 'T00:00:00')` to avoid time zone shifts.
- An app redesign is in progress (`docs/redesign-plan.md`). New screens use `components/ui/` and theme colors: `primary` is deep green, `accent` is gold (never with white text on it). The theme is still keyed `gold`. Old screens keep some hardcoded colors and Iconify icons until rebuilt.
- `tests/ui/gallery.jsx` shows every shared piece; add new pieces there.
- Some UI text is in Tagalog. Keep it as is.
- Indentation and quote style differ between files. Match the file you are editing.

## Known issues (not fixed)

Do not fix these unless asked. Remove an entry once it is fixed.

1. `saveAttendance` deletes the date's records, then inserts new ones, with no transaction. A failed insert loses that date's attendance until it is saved again. Needs a database function.
2. Nothing in the database is known to stop two devices creating two sessions for one date.
3. Keyboard and screen reader use, color contrast and small UI details are not done. `themes/ThemeSwitcher.js` is unused.
4. `npm audit` reports vulnerable packages.

Details: `docs/review/`.
