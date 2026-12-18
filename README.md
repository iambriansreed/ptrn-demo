# Permit Center, a ptrn demo

A small city permit portal built with the ptrn design system (`@ptrn/react`, `@ptrn/styles`, `@ptrn/icons`), set up the way a project outside the ptrn repo would set it up. Three pages: a requests list with search and a sortable table, a three-step request form, and settings with every ptrn theme in light and dark.

What it took to get there, and everything that got in the way, is in [SETUP-NOTES.md](SETUP-NOTES.md).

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
| `npm run check:ptrn` | Runs ptrn's `validate_code` rules over every component in `src/`, and checks that every CSS variable a stylesheet reads is a ptrn token. Checks against the installed `@ptrn/react`, so it matches the version the app builds with. |
| `npm run ptrn:update` | Rebuilds ptrn from `../ptrn`, packs it into `vendor/` and installs it. |

## Where ptrn comes from

ptrn is not on npm yet, so the packages are tarballs in `vendor/`, packed from the sibling checkout at `../ptrn`. After a change in ptrn, run `npm run ptrn:update`. Once ptrn is published, replace the `file:vendor/...` versions in `package.json` with real ones and delete `vendor/` and `scripts/update-ptrn.ts`.

`.mcp.json` connects an AI assistant working in this folder to the ptrn MCP server, which answers from the catalog the installed `@ptrn/react` ships.
