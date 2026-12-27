# Sabbath School Attendance

A web app for tracking Sabbath School attendance. It can be installed on a phone as an app (PWA).

## Features

- **Login** with an email and password. There is no sign-up screen, so accounts are created in Supabase.
- **Dashboard**: totals for the latest session (Youth, Adult, Children) and the five most recent sessions.
- **Take attendance**: pick a date up to today, then check members one by one or a whole family at once. Saved dates can be updated.
- **Members**: add, edit and delete members, with search and category filters.
- **Families**: add, edit and delete families.
- **History**: past sessions with totals, details of who was present, and session deletion.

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

The database needs the `families`, `members`, `attendance_sessions` and `attendance_records` tables. The repo has no setup script for them; see the data model in [AGENTS.md](AGENTS.md).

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

## For AI agents

Read [AGENTS.md](AGENTS.md) first. It maps each screen to its files and lists known issues.
