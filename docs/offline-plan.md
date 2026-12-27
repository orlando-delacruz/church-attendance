# Plan: Offline mode

Status: all phases are built and tested on `feature/offline`, except the release steps (preview link, phone test, merge). The database update is live.

Differences from the plan:
- `save_attendance` takes the date and the present IDs only.
- The live database already had the unique rules and delete rules; it was missing login-only access, now added, and public sign-up is off.

## Context
Internet is weak or missing where this app is used, and some users have no load. Today the app opens offline but is not usable: lists do not load, saving fails, and after about one hour offline the login expires and the app goes to the login page, which cannot work without internet.

**Goal:** everything works with no internet (attendance, people, families, history). Work is kept on the phone and sent by itself when internet returns.

**Decisions made:** everything works offline; one person uses the app, so the last change wins; a small database update is approved, and you run it yourself.

## Recommendation
Yes, it can be done. Make the app **phone-first**: every screen reads from a copy on the phone, and every change is saved on the phone first, then sent. Online and offline use the same path, so there is one behavior to test. It is also faster on weak signal, because screens no longer wait for the internet.

```
Screen -> copy on phone + waiting list -> sent in order when internet works -> Supabase
```

### Limits you should know
- **The first login on each phone needs internet**, to log in and download the names.
- **Sending happens only while the app is open.** Phones do not reliably let web apps send in the background, and iPhones never do. The app shows clearly when work is still waiting.
- **Work not yet sent exists only on that phone.** If the phone is lost or the browser data is cleared, that work is lost.
- **Install the app on the home screen.** iPhone can erase data of a website that was not installed after about 7 days without use.
- Members' names are stored on the phone until logout.

## Phase 0: Prepare
1. Commit the logout confirmation. Work on a new branch `feature/offline` from `redesign/app-ui`.
2. I give you one read-only SQL query to run in Supabase. You paste the result: ID types, delete rules, access rules (RLS), and duplicate dates. **The ID type decides how new people get an ID offline:**
   - `uuid`: the phone creates the final ID. Simplest.
   - number: add a `client_id` column, and swap the temporary ID when sending.

## Phase 1: Database update (you run it)
SQL file in `supabase/migrations/`, with a backup step and an undo script:
- Clean up duplicate dates first. I show them; you choose.
- One session per date; one record per person per session.
- `save_attendance(date, member IDs, present IDs)`: saves a whole date or nothing, and is safe to send twice. It runs with the user's own permissions, so access rules still apply.
- Family and member delete rules, only if they are missing.

This also fixes the open critical bug (a save failing midway erases a date). The current live app keeps working with these changes. **Stop here until you confirm it ran.**

## Phase 2: App opens and stays logged in offline
- `public/sw.js` and a small step in `vite.config.js`: store all app files of a release together during install. Today only files already used are stored. If the network takes over 3 seconds, open the stored copy.
- Keep the Figtree font inside the project instead of Google Fonts.
- `src/App.jsx`: remember the logged-in user and open at once, without waiting for the login check. Go to login only after a real logout or when Supabase rejects the login, not when the internet is missing.
- If the login is rejected later, keep the waiting work and ask to log in again.

## Phase 3: Copy on the phone and waiting list
New folder `src/lib/offline/`, using the browser's own database (IndexedDB), with no new package:

| File | Job |
| --- | --- |
| `store.js` | Keeps the copy of families, members and attendance, plus the waiting list |
| `apply.js` | Applies waiting changes on top of the copy (add, edit, delete, save attendance) |
| `sync.js` | Sends changes one by one in order, then downloads a fresh copy |

- `src/services/*` keep their function names and results, so the screens barely change. They read the phone copy and add changes to the waiting list. The Home query moves into `historyService.js`.
- Each change can be sent twice safely, because a weak signal can lose the reply.
- A change leaves the list only after Supabase confirms it.
- Requests stop after 10 seconds. "Offline" is judged by real requests, because a phone with no load often still says it is connected.
- Send after each change, when internet returns, when the app is opened, and every minute while something is waiting. Only one tab sends at a time.
- When online, a change Supabase refuses still shows an error right away, as now.

## Phase 4: What people see
- A small status on every page: "Offline", "3 changes waiting", "Sending…". Nothing is shown when all is well.
- Saved screen while offline: "Saved on this phone. It will be sent when there is internet."
- Account: last sent time, number waiting, and a "Send now" button.
- A refused change shows what it was, with "Try again" and "Remove", and never blocks silently.
- Logout with waiting work: warns first and offers "Send now". Logging out anyway needs a second clear confirmation. Logout clears the names from the phone.
- One line in "How to use this app" about working offline.

## Phase 5: Test and release
1. Add offline tests to `tests/e2e/`, reusing the simulated database in `fixtures.js`.
2. Update `AGENTS.md`, `README.md` and the review report.
3. Preview link, then your phone test in airplane mode. Release only after you approve.

Each phase ends with lint, build, all tests and one commit.

## Must keep working
Unsaved-changes warning, double-tap protection, duplicate name warning, delete confirmations, and moving installed phones to a new release without a blank screen.

## Verification
Automated, all with the simulated database:
- Open offline from a closed app, also with an expired login.
- Offline: add a family, add a person to it, mark them present, edit, delete, and view history; restart the app; reconnect; the database matches exactly.
- Connection drops before, during and after sending: nothing lost, nothing doubled.
- "Connected but no internet", very slow internet, refused change, login rejected, logout with waiting work, two tabs, and an app update while work is waiting.
- All 42 current tests still pass.

You, on a real phone: log in, turn on airplane mode, close and reopen the app, take attendance, add a person, turn internet on, and check the result on another device.

## Not included
Combining changes from several people for the same date, sending while the app is closed, and first login without internet.
