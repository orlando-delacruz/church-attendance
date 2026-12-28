# Plan: manage categories (Adult, Youth, Juniors, Children)

Status: built on `feature/groups`, not released. Both database files were run on the live database on 2026-12-28.

## Why
The three categories are written into the app and the database, so a new one such as Juniors cannot be added. You should be able to add, edit and delete categories yourself.

## Decisions
- A category has a name, a color and an icon.
- Deleting a category that has people asks which category they move to.
- Managed on People: **Families | Groups | Categories**.
- Released together with groups: one database update, one release.

## How it will work
**Categories tab:** a list with icon, name and number of people. Add, edit, delete, and move up or down (so Juniors can sit between Youth and Children).

**Form**
- Name (for one person: "Junior") and name for many ("Juniors", filled in for you).
- A color from six readable ones, and an icon from a small set.

**Everywhere else** follows your list and its order: filter buttons, the person form, name circles, the count boxes on Home and History, and the PDF. Juniors is not added for you; you add it in the app.

| Action | Result |
| --- | --- |
| Delete a category with people | You pick the new category; they move, then it is deleted. |
| Delete the last category | Not allowed. |
| Same name twice | The app warns first. |

Reports use the category a person is in **now**, as they do today.

## Phase 1: Prototype (you approve the look)
Add to the design canvas: the Categories tab, the form, the delete-and-move question, and Home with four categories (phone and computer). **Stop for approval.**

## Phase 2: Database
New file `supabase/migrations/20261229000001_categories.sql`, with undo and checks, tested on a throwaway database.
- New table `categories` (`id`, `name`, `plural`, `color`, `icon`, `sort`), with Adult, Youth and Children already in it.
- Their ids are the words people records already hold, so **no person record changes**, and unsent work on a phone stays valid.
- The fixed "only three categories" rule is replaced by a link to the table.
- `delete_category(id, move_to)` moves the people and deletes, all at once.
- Logged-in access only, like the other tables.

## Phase 3: Data and offline
- `src/lib/offline/apply.js`, `sync.js`: download categories; add `saveCategory`, `deleteCategory`. A phone with an old stored copy gets the three defaults.
- New `src/services/categoriesService.js`; `SyncCard.jsx` names the new changes.
- `src/lib/groups.js` becomes the categories helper (defaults, colors, icons, and a `useCategories` hook).

## Phase 4: Screens
- New `src/pages/CategoriesPage/`, route `/categories`; `PeopleTabs.jsx` gets the third tab.
- Read the list instead of the fixed three: `GroupChips`, `GroupTiles`, `PersonAvatar`, `TickRow` (rename the first two to `Category…`), `PersonSheet`, People, groups, attendance and History screens.
- `countByGroup` in `src/lib/format.js` counts any number of categories; `src/lib/pdf.js` builds its rows and columns from the list.
- Chips and count boxes wrap onto a second line when there are many.

## Phase 5: Test, then release
- Tests: add, edit, reorder, delete with move, last category, duplicate name, offline then send, old stored copy, four or more categories on a 360 px phone, PDF columns. All 76 current tests still pass.
- Update `AGENTS.md`, `README.md`. Commit on `feature/groups`.
- **Stop for your approval.** Then: copy the current tables, check the live database's category rule (read only), run the groups file, run the categories file, merge into `main`.

## Not included
Automatic category from age or birthday, and remembering a person's old category in past reports.
