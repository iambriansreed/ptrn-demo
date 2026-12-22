# Permit Center, a ptrn demo

A small city permit portal built with the ptrn design system (`@ptrn/react`, `@ptrn/styles`, `@ptrn/icons`), installed from npm (`@ptrn/react` 0.2.0, `@ptrn/styles` and `@ptrn/icons` 0.1.0) and set up the way a project outside the ptrn repo would set it up. It uses all 106 ptrn components, each where a real permit site would need it, so the demo doubles as a test bed for the library.

| Page | What it exercises |
| --- | --- |
| Shell | Site alert, official banner, language menu, top navigation with a dropdown and search, bottom navigation on phones, footer, identifier, snackbar. |
| Requests (`#/`) | Stats with skeletons, search, segmented control, a sortable paginated table with links and a row actions menu, a floating action button. |
| Request (`#/requests/<id>`) | Breadcrumb, step indicator, summary card, popover, tabs, tooltip, avatars, file upload with progress, messages, process list, accordion, rating, a withdraw dialog. |
| New request (`#/new`) | A four-step form: international phone, memorable date, one-time code, combo box, date range, number stepper, slider, chips, and a scrim while it sends. |
| Parks (`#/parks`) | Carousel of cards, a listbox menu, checkbox group, select, filter chips, list collection with pagination, empty state, calendar. |
| Help (`#/help`) | Side navigation, search with suggestions, a quick tour with a page control, prose with in-page navigation, list, accordion, news. |
| Account (`#/account`) | Forms, password requirements, an input mask, flags, radio and checkbox options, switches, toggle option, badges. |
| Settings (`#/settings`) | Every theme in light and dark, switches, a native select, a standalone character count, and a confirm modal. |

The whole app can be rebuilt from [PROMPT.md](PROMPT.md). What it took on the latest published packages, which 0.1.0 problems they fixed, and what is still in the way, is in [SETUP-NOTES.md](SETUP-NOTES.md).

## Run it

```bash
npm install
npm run dev
```

The dev server is at http://127.0.0.1:5180.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload. |
| `npm run build` | Type check, then a production build in `dist/`. |
| `npm run preview` | Serves the production build at http://127.0.0.1:5181. |
| `npm run typecheck` | Type check only. |
| `npm run check:ptrn` | Runs ptrn's `validate_code` rules over every component and stylesheet in `src/`, against the installed `@ptrn/react`, so it matches the version the app builds with. |
| `npm run check:coverage` | Fails if any component in the installed `@ptrn/react` catalog is not used, so a new component in a release shows up here. |

## AI tools

`.mcp.json` connects an AI assistant working in this folder to the ptrn MCP server (`npx -y @ptrn/mcp`), which answers from the catalog the installed `@ptrn/react` ships.

## Deployment

Every push to `main` builds the site and deploys it to GitHub Pages (`.github/workflows/pages.yml`) at https://demo.ptrn.iambrian.com.
