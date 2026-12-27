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
| `/dashboard` | `DashboardPage/` | Supabase call inside the page | `recent-sessions` |
| `/attendance/take` (`?date=yyyy-MM-dd`) | `TakeAttendance/`: page, `CalendarSheet`, `SavedScreen` | `services/attendanceService.js` | `members`, `today-session` + date, `all-sessions` (calendar) |
| `/members` (People) | `MembersPage/`: page, `PersonSheet`, `FamilySheet` | `services/membersService.js` | `families` |
| `/history` | `HistoryPage/` | `services/historyService.js` | `all-sessions` |
| `/history/:sessionId` | `HistoryDetailPage/` | `services/historyService.js` | `session-detail` + id |
| `/account` | `AccountPage/`: page, `HelpSheets` | `context/UserContext.js` | none |

Shared code, all under `src/`:

| Need | File |
| --- | --- |
| Bottom bar (phone) and side bar (wide) | `components/layout/Layout.jsx` |
| Green page header, body, grid, card | `components/layout/Page.jsx`, `Page.styled.js` |
| Buttons, fields, chips, tiles, rows, sheets, empty and loading states, icons | `components/ui/` |
| Logo, church illustration, list of saved dates | `components/Logo.jsx`, `Scene.jsx`, `SessionList.jsx` |
| "Could not load" with Try again | `components/LoadError.jsx` |
| Popups: error, success, delete, unsaved, duplicate name | `lib/dialogs.js` |
| Unsaved attendance warning | `lib/useUnsavedGuard.js` |
| Install offer and banner | `lib/install.js`, `components/InstallPrompt.jsx` |
| Group names, icons, colors; dates and totals | `lib/groups.js`, `lib/format.js` |
| Colors, fonts, popup styles | `themes/themes.js`, `themes/GlobalStyle.js` |
| App entry, QueryClient, shared error popup, service worker | `main.jsx` |

PWA files: `public/sw.js`, `public/manifest.json`, `index.html`.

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

- Page styles live in a sibling `*.styled.js`, imported as `import * as S from './X.styled'`. Style-only props start with `$`.
- Build from `components/ui/` and theme colors. `primary` is deep green, `accent` is gold (never with white text on it). Add new shared pieces to `tests/ui/gallery.jsx`.
- Server data: `useQuery` + `Skeleton` while loading + `LoadError` when it fails; `useMutation` + `invalidateQueries`. Mutation errors are shown once for the whole app in `main.jsx`.
- Member or family changes call `invalidateQueries()` with no key, because every screen depends on them.
- To block repeat submits, check `queryClient.isMutating()` in the handler; `isPending` updates a moment late.
- The router is a data router; the unsaved warning needs it.
- `public/sw.js`: network first for pages, cache first for hashed `/assets/`.
- Parse stored dates as `new Date(date + 'T00:00:00')` to avoid time zone shifts.
- All app text is simple English. The database value `Children` shows as "Child" for one person.
- `tests/e2e/quality.spec.js` checks every screen: 13 px minimum text, 44 px targets, contrast, names.
- Indentation and quote style differ between files. Match the file you are editing.

## Known issues (not fixed)

Do not fix these unless asked. Remove an entry once it is fixed.

1. `saveAttendance` deletes the date's records, then inserts new ones, with no transaction. A failed insert loses that date's attendance until it is saved again. Needs a database function.
2. Nothing in the database is known to stop two devices creating two sessions for one date. The app uses the fullest one, so Edit on an older duplicate may open the other.
3. `npm audit` reports vulnerable packages.

Details: `docs/review/`.
