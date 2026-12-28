# Sabbath School Attendance

A web app for tracking Sabbath School attendance. It can be installed on a phone as an app (PWA).

## Features

- **Login** with an email and password. There is no sign-up screen, so accounts are created in Supabase.
- **Home**: take today's attendance, see the last totals by group and earlier dates.
- **Take attendance**: tap each name, or "All here" for a family. With groups, each group is a folder that is opened and marked, then everything is saved at once. Pick an earlier date from the calendar to change it.
- **People**: add, edit and delete people and families, with search and category filters.
- **Categories**: add, edit, reorder and delete categories (such as Juniors), each with a color and icon. Deleting one moves its people to another.
- **Groups**: add, edit and delete groups, give each a photo, choose its people, and set positions (such as Secretary) and who holds them.
- **History**: a chart and list of saved dates, who was present, how many per group, editing, deleting and PDF export for all groups or one.
- **Account**: what is still waiting to be sent, a short guide, installing the app, and logging out.
- **Works offline**: after the first login, everything can be done with no internet. It is kept on the phone and sent when the app is open and internet returns.

## Stack

React 19, Vite, styled-components, TanStack Query, React Router, Supabase. Hosted on Vercel.

## Setup

1. Install Node.js 20.19+ or 22.12+.
2. Install the dependencies:

   ```sh
   npm install
   ```

3. Create a `.env` file in the project root with your Supabase project values:

   ```sh
   VITE_SUPABASE_URL=
   VITE_SUPABASE_ANON_KEY=
   ```

4. Start the app:

   ```sh
   npm run dev
   ```

The database needs the `families`, `members`, `attendance_sessions` and `attendance_records` tables (see [AGENTS.md](AGENTS.md)), then the scripts in `supabase/migrations/`, in order. Run a new script before releasing the app that needs it.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |
| `npm run test:e2e` | Run the browser tests (first time: `npx playwright install chromium`) |

## Deploy

Import the repo into Vercel and set the two environment variables above. `vercel.json` sends every path to `index.html` so page refreshes work.

On the free Supabase plan a project is paused after about a week without use. `vercel.json` runs `api/keep-alive.js` once a day to prevent that. If it is ever paused, press Restore in the Supabase dashboard.

## For AI agents

Read [AGENTS.md](AGENTS.md) first. It maps each screen to its files and lists known issues.
