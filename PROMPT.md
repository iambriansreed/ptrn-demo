# Prompt: build "Permit Center, a ptrn demo"

Build a small React app that demonstrates the ptrn design system the way a project outside the ptrn repo would use it. Install ptrn from npm: the latest published `@ptrn/react`, `@ptrn/styles` and `@ptrn/icons` as dependencies, and the latest `@ptrn/mcp` as a dev dependency (`npm install @ptrn/react@latest ...`, saved with a caret range). Never use local links, `file:` tarballs or workspace paths. The packages version separately, so they need not share a number.

Look every component, prop, token and icon up instead of guessing: use the ptrn MCP server (`search_components`, `get_component`, `get_tokens`, `search_icons`, `get_guidelines`, `validate_code`) or the `catalog.json` and `.d.ts` files the installed `@ptrn/react` ships. Where this prompt names a prop that the installed version does not have, use what it has and write the difference down in `SETUP-NOTES.md`. Where it describes a workaround for an older release, use the installed version's own way if it has one, and keep the workaround only if the problem is still there.

The app is a city permit portal. Nothing is sent anywhere: requests live in memory until the page reloads.

The demo is also the field test for each ptrn release, so it uses **every component `@ptrn/react` exports**, each where a real permit portal would use it. Build the base app described first, then extend it as "Part 2: every component" describes; where the two differ, Part 2 wins. Record every bug, missing feature, doc error or awkward API in `SETUP-NOTES.md` with enough detail (file, what happens, how to reproduce, the workaround) for someone to fix it in ptrn.

## Project setup

- Vite + React 19 + TypeScript, ES modules (`"type": "module"`), `"private": true`, name `ptrn-demo`, version `0.0.0`, `engines.node` `>=24`.
- Dependencies: `@ptrn/icons`, `@ptrn/react`, `@ptrn/styles` (each the latest release, caret range), `react`, `react-dom` (19). Dev dependencies: `@ptrn/mcp` (latest, caret range), `@types/node` (24), `@types/react`, `@types/react-dom`, `@vitejs/plugin-react`, `typescript`, `vite`. Use the current releases.
- Scripts: `dev` (`vite`), `build` (`tsc && vite build`), `preview` (`vite preview`), `typecheck` (`tsc`), `check:ptrn` (`node scripts/check-ptrn.ts`), `check:coverage` (`node scripts/check-coverage.ts`).
- `vite.config.ts`: the React plugin; dev server on `127.0.0.1:5180`, preview on `127.0.0.1:5181`, both `strictPort`.
- `tsconfig.json`: target ES2022, lib ES2023 + DOM + DOM.Iterable, module ESNext, `moduleResolution: bundler`, `jsx: react-jsx`, strict, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, `skipLibCheck`, `noEmit`, `isolatedModules`, `resolveJsonModule`, `types: ["vite/client", "node"]`. Include `src`, `scripts` and `vite.config.ts`.
- `.gitignore`: `node_modules`, `dist`, `*.local`, `.DS_Store`, secrets (`.env`, `.env.*` but not `.env.example`, `*.pem`, `*.key`), logs and caches (`*.log`, `.vite`, `*.tsbuildinfo`).
- `.mcp.json`: an `mcpServers.ptrn` entry running `npx -y @ptrn/mcp`, so an AI assistant in this folder can use the ptrn MCP server.
- Formatting: 4-space indent, single quotes, semicolons, lines up to about 120 columns. Imports sorted: packages first, then a blank line, then relative imports.

## ptrn setup

- `index.html`: `lang="en"`, charset, viewport, `<meta name="description" content="A demo of the ptrn design system: a city permit portal built with @ptrn/react.">`, favicon `/favicon.svg` (`image/svg+xml`), title `Permit Center, a ptrn demo`. The `<body>` carries `data-ptrn` (it turns on ptrn's page font, background, text color and link styles), with a comment saying so. `<div id="root">` and the `/src/main.tsx` module script.
- `src/main.tsx`: import `@ptrn/styles/fonts.latin.css` (the Latin-only font set, since the app is English) and `./app.css` first, with a comment explaining both, then render `<App />` in `StrictMode` into `#root`.
- `src/App.tsx`: `<UIProvider defaultTheme={initialTheme()}>` around the app. In 0.1.0, `UIProvider` loaded ptrn's tokens and themes itself and `StylesProvider` was not rendered by the app; follow what the installed docs say is needed and record it.
- One import path per component (`@ptrn/react/Button`), icons from `@ptrn/icons/<Name>` (named `Svg<Name>`), theme helpers from `@ptrn/react/utils/uiContext`, `useUIContext` from `@ptrn/react/hooks/useUIContext`, the installed version from `@ptrn/react/package.json`.
- Use `*Field` components for labelled controls, `Flex` and `Grid` for layout, `Txt` for text. Custom CSS only for the page shell, using ptrn tokens only.
- `public/favicon.svg`: a 32x32 rounded square (`rx="6"`) filled `#005ea2` with a white "P" path: `<path d="M9 23V9h8a5 5 0 0 1 0 10h-5v4z" fill="#fff"/>`.
- `public/CNAME`: `demo.ptrn.iambrian.com`.

## Source files

### `src/data.ts`

Sample data. A `RequestStatus` union: `'Approved' | 'In review' | 'Needs info' | 'Submitted' | 'Withdrawn'` (Withdrawn shows an error `Tag`). A `PermitRequest` type: `id`, `permit`, `location`, `date` (`mm/dd/yyyy`, the format the date picker reads and writes), `status`.

- `PERMITS` (value/label): shelter "Park shelter", block-party "Block party", food-truck "Food truck", filming "Filming", special-event "Special event".
- `LOCATIONS`: riverside "Riverside Park", oak-hill "Oak Hill Commons", harbor "Harbor Green", main-street "Main Street Plaza".
- `GROUP_SIZES`: small "Up to 25 people", medium "25 to 100 people", large "More than 100 people" with description "Needs a site plan before approval."
- `SAMPLE_REQUESTS`:
  - PC-1042, Park shelter, Riverside Park, 06/14/2027, Approved
  - PC-1043, Block party, Main Street Plaza, 07/04/2027, In review
  - PC-1047, Food truck, Harbor Green, 05/22/2027, Needs info
  - PC-1051, Filming, Oak Hill Commons, 08/09/2027, Submitted
  - PC-1055, Park shelter, Oak Hill Commons, 06/28/2027, Approved
  - PC-1058, Special event, Riverside Park, 09/12/2027, In review
- `labelOf(options, value)`: the label for a value, or `''`.

### `src/route.ts`

Hash routing, so the built site works on any static host with no rewrites. Routes `requests` (`#/`), `new` (`#/new`), `settings` (`#/settings`) in an exported `HREF` map; an unknown hash is `requests`. `useRoute()` uses `useSyncExternalStore` on `hashchange`; `navigate(route)` sets `location.hash`.

### `src/theme.ts`

- `initialTheme()`: the theme saved in `localStorage` under `ptrn-demo:theme` if it is one of ptrn's `COLOR_THEMES`, else `default-dark` when the system prefers dark, else `default`. Passed to `UIProvider`'s `defaultTheme`.
- `useTheme()`: returns `[theme, setTheme]` from `useUIContext`, where the setter also saves the choice to `localStorage`.

### `src/App.tsx`

`App` renders `UIProvider` around a `Shell`. `Shell`:

- Holds the requests list (starting with `SAMPLE_REQUESTS`) and a snackbar message.
- On every route change sets `document.title` to `<page title> - Permit Center` (titles: "Your requests", "Request a permit", "Settings"). After the first render, a route change also moves focus to `<main>` (`tabIndex={-1}`) and scrolls to the top, so a new page is announced like a page load.
- Layout: `.shell` div with `AppHeader`, `<main className="shell-main">` with the current page, `AppFooter`, and one `Snackbar` (`open` while there is a message, `timeout` 6000, inline `onClose` that clears it).
- New request: the next id is `PC-${1059 + requests.length - SAMPLE_REQUESTS.length}`. On submit, the request is added to the top of the list and the snackbar says "Request PC-1059 was sent. We will email you within 3 business days." (with the real id).
- Settings: gets the request count; clearing empties the list and the snackbar says "Your requests were deleted."

### `src/components/AppHeader.tsx`

A sticky `<header className="shell-header">` with a `Flex` bar (`className="shell-bar"`, space-between, wraps):

- Brand: a `<span className="brand-mark" aria-hidden="true">` holding the `Park` icon, then a `Link` "Permit Center" to `#/`, size large, variant subtle.
- `<nav aria-label="Main">` with a `Flex as="ul"` list (`className="nav-list"`) of subtle `Link`s: Requests, New request, Settings. The current one has `aria-current="page"`.
- An icon-only tertiary `Button` that toggles dark mode with `withDarkMode(theme, !dark)` (using `isDarkTheme`). Label "Switch to light mode" with the `LightbulbOutline` icon when dark, "Switch to dark mode" with `Lightbulb` when light.

### `src/components/AppFooter.tsx`

`<footer className="shell-footer">` with `Txt` body-small "Permit Center is a demo of the ptrn design system, built with @ptrn/react <version>." (version read from `@ptrn/react/package.json`) and a small `Link` "ptrn docs" to `https://ptrn.iambrian.com` with the `external` trailing icon.

### `src/pages/Requests.tsx` (route `requests`)

- `h1` "Your requests" (heading-h1) and body-large "Track the permits you asked for, and what each one still needs."
- A dismissible informational `BannerAlert`: header "Park shelters are open for summer", body "Shelters at every park can be booked from May 1 through September 30.", call to action "Book a shelter" that goes to `new`.
- A 3-column `Grid` (min column width 200px) of stat cards (outlined `Card`, a number in a display text style over a label): "In review" (In review plus Submitted), "Need your attention" (Needs info), "Approved".
- An outlined `Card` with `h2` "All requests" (heading-h3) and a search `Input` (not `SearchBar`, which is an autocomplete) with `aria-label="Search requests"`, placeholder "Search by permit, place or status", a leading `Search` icon and `enterKeyHint: 'search'`. It filters on id, permit, location and status, case-insensitive.
- A `Table` titled "Permit requests", page size 5, columns: Request (id, 120px, string sort), Permit (string sort), Location (string sort), Date (130px, date sort), Status (140px, a pill `Tag`: Approved success, In review info, Needs info warning, Submitted base).
- With nothing to show, an `EmptyState`: when there are requests, "No requests match" / "Try a different permit, place or status." / "Clear the search"; when there are none, "No requests yet" / "When you ask for a permit, it shows up here." / "Request a permit" (goes to `new`).

### `src/pages/NewRequest.tsx` (route `new`)

- `h1` "Request a permit" and body-large "It takes about five minutes. We reply by email within 3 business days."
- A `ProgressionStepper` with steps Contact ("Who is asking"), Event ("What, where and when"), Review ("Check and send"), and the current step as completed step.
- An outlined `Card` holding a `<form noValidate>`. Its first child is an `h2` (`className="step-heading"`, `tabIndex={-1}`) with the step name as heading-h3.
- Step 1, Contact: `InputField` "Full name" (required, `autoComplete="name"`); `InputField` "Email" (required, helper "We send updates about your request here.", `autoComplete="email"`, `inputMode: 'email'`); `InputPhoneField` "Phone" (label trailing "Optional", initial country US).
- Step 2, Event: `SelectField` "Permit" (required, `PERMITS`); `SelectField` "Location" (required, `LOCATIONS`); a wrapping row with `DatePickerField` "Date" (required) and `TimePickerField` "Start time" (Optional); `RadioGroupField` "Group size" (required, `GROUP_SIZES`).
- Step 3, Review: a summary `<dl className="summary">` (Name, Email, Phone or "Not given", Permit, Location, Date joined to time with " at ", Group size; terms in labels-base `Txt`), a `Divider`, `TextareaField` "Anything else we should know" (Optional, max 500), and `CheckboxGroupField` "Agreements" (required) with two full-sentence options: "I will follow the park rules and leave the site as I found it." (`rules`) and "The city may contact me about this request." (`contact`).
- Validation runs on Continue/Send, not while typing. Messages: "Enter your full name.", "Enter your email address.", "Enter an email address like name@example.com." (simple `x@y.z` check), "Choose the kind of permit.", "Choose where it will happen.", "Enter the date, as mm/dd/yyyy.", "Choose how many people will come.", "Agree to the park rules to send the request." (only `rules` is required). Errors show through each field's `invalid` and `errorMessage`. Once shown, errors update live until the step passes; changing step clears them.
- After a failed attempt, focus the first control inside the first `[aria-invalid="true"]` element (the element itself if it is an input, button or textarea).
- Moving to a new step scrolls to the top (so the stepper shows) and focuses the step heading with `preventScroll`.
- Buttons in a space-between wrapping row: secondary "Cancel" on step 1 (goes to `requests`) or "Back"; primary `type="submit"` "Continue", or "Send request" on the last step. Sending creates a `Submitted` request with the permit and location labels and the date, then goes to `requests`.

### `src/pages/Settings.tsx` (route `settings`)

- `h1` "Settings". Each section is an outlined `Card` with an `h2` (heading-h3) and a body-small description.
- Appearance ("Every theme comes from @ptrn/styles, in a light and a dark version."): `SelectField` "Theme" listing `LIGHT_THEMES` with names Default, Project theme, Forest, Lagoon, Plum, Berry, Clay (value `lightThemeOf(theme)`, keeps the dark setting through `withDarkMode`); `SwitchOption` "Dark mode", "Use the dark version of the theme."
- Notifications ("How we tell you a request has changed."): `SwitchOption` "Email" (on) and "Text message" (off, "Standard message rates may apply."), local state only.
- Your data ("You have N requests on file."): a secondary destructive `Button` "Delete all requests", disabled at zero, opening a `Modal`: header "Delete all requests?", description "Confirm deleting every request." (not shown, it is the accessible description), cancel "Keep them", destructive call to action "Delete requests", body text "Requests that are still in review are withdrawn. This cannot be undone." After a delete, focus returns to the "Your data" card (focusable from script, `tabIndex={-1}`) through `Modal`'s `returnFocus`, since the disabled button cannot take it; "Keep them" returns focus to the button as usual.

### `src/app.css`

Only the page shell, tokens only (a comment at the top says so):

- `body { margin: 0 }`; `.shell` a full-height (`100dvh`) column.
- `.shell-header`: sticky top, `z-index: var(--z-index-navbar)` (comment: above page content such as switch inputs, below menus, dialogs and the scrim), bottom border `1px solid var(--theme-color-base-lighter)`, page background color.
- `.shell-bar`, `.shell-main`, `.shell-footer`: border-box, full width, max 72rem, centered, inline padding `--theme-site-margins-width`. Bar block padding `--usa-spacing-2`. Main grows, block padding `--usa-spacing-5`, no outline (it only takes focus from script).
- `.shell-footer`: wrapping space-between flex row, gap `--usa-spacing-2`, block padding `--usa-spacing-3`, top border like the header's.
- `.brand-mark`: inline-flex, width `--usa-spacing-4`, color `--theme-color-primary-medium`.
- `.nav-list`: no margin, padding or bullets. The current page link (`[aria-current='page']`) is bold and underlined with offset `--usa-spacing-05`. Use a font weight token if it is a valid CSS weight, else a number.
- `.step-heading`: no margin, no outline.
- `.summary`: a grid with gap `--usa-spacing-2`; each row a two-column grid `minmax(8rem, 12rem) 1fr`; `dd` no margin.
- At `width <= 40rem`: shell inline padding becomes `--theme-site-margins-mobile-width` and summary rows stack in one column with no gap.

### `scripts/check-ptrn.ts`

Run with plain `node` (type stripping). Uses `loadProjectCatalog` and `validateCode` from `@ptrn/mcp` to check every `.tsx` file and every `.css` file under `src/` (CSS with `language: 'css'`) against the catalog of the installed `@ptrn/react`. Prints each issue as `src/<file>:<line>:<col>  <severity> <rule>: <message>` plus its fix, then a summary line ("Checked N components and M stylesheets against @ptrn/react <version> (<catalog file>): X errors, Y warnings."). Exits 1 on any error; warnings pass.

## Part 2: every component

Every component in the installed `catalog.json` appears at least once, in a place it makes sense for, used the way its docs describe. Check coverage with a script (below), not by eye. Keep the copy plain and specific to permits and parks. The city is fictional ("Riverton"), and the site says it is a demo wherever it uses government furniture (`BannerOfficial`, `Identifier`), so nobody mistakes it for a real government site.

### Routes

Hash routes, as before, plus a parameter: `#/` requests, `#/requests/<id>` one request, `#/new` new request, `#/parks` parks, `#/help` help, `#/account` account, `#/settings` settings. An unknown hash or request id shows the requests page (an unknown id shows an `EmptyState` "We can't find that request"). Each page sets `document.title` and moves focus to `<main>` on navigation, as before.

### Shell (every page)

- `SiteAlert` (informational, slim, at the very top): "This is a demo. Permit Center and the City of Riverton are not real, and nothing you enter is sent anywhere."
- `BannerOfficial` (`domain="gov"`), right under it, because the demo shows what a city site built on ptrn looks like.
- A slim utility row with `MenuLanguage` (English, Español, Tiếng Việt; choosing one shows a snackbar "Translations are not part of the demo." and keeps English) and the dark-mode icon `Button`.
- `NavigationTop` replaces the hand-built header: title "Permit Center", the `Park` icon as logo, items Requests, New request, Parks, Help (a dropdown: Getting started, Fees, Park rules, FAQ, each a `#/help` link from `HELP_TOPICS`), secondary items Account and Settings, and `onSearch` that goes to `#/help` with the query in the Help page's search. The current page is marked `current`. The header search should be empty again after it submits.
- `BottomNavigation` (`mode="fixed"`), shown only below 640px wide, with Requests (badge: requests that need info), New, Parks, Account, each with an icon and an `href`, so it is a navigation landmark of links with the current page marked, not a tab list.
- `Footer` (medium): links Requests, Parks, Help, Accessibility; agency "Riverton Parks and Recreation (demo)"; contact heading "Permit desk", phone "(555) 010-0199", email "permits@example.com"; social links (`x`, `facebook`, `youtube`) to `#`; its children carry the "built with @ptrn/react <version>" line.
- `Identifier` after the footer: domain "demo.ptrn.iambrian.com", agency "Riverton Parks and Recreation, a fictional agency", the required links all to `#/help`, `usaGov={false}`.
- One `Snackbar`, as before.

### Requests page (`#/`)

- The base content, plus: on first load the stats and table "load" for 800 ms. Meanwhile the stat cards show `Skeleton` (rectangular) and `Txt skeletonLines`, and the table area shows `SkeletonText` (4 lines) and a `ProgressCircle` "Loading your requests".
- The filter `Input` becomes `Search` with `hideSubmitButton` (it filters as you type and shows no list).
- A `SegmentedControl` "Show": All, Open (Submitted, In review, Needs info), Approved, above the table.
- The Request column links to the request (`Link`), and a last "Actions" column holds a tertiary icon-only `MenuButton` (`MoreVert`, `placement="bottom-end"`) with View, Upload documents (links to the Documents tab) and Withdraw (disabled once approved; opens the withdraw dialog on the request page).
- A `Fab` "New request" (`Add` icon, `container="page"`, bottom right) on this page only. On phones it must sit above the bottom navigation; add CSS only if ptrn does not do it.

### Request page (`#/requests/<id>`)

- `Breadcrumb`: Requests, then the request id.
- The `h1` is the permit and id, with its status `Tag`.
- `StepIndicator` (Submitted, In review, Approved; small counters; current step from the status, "Needs info" counts as In review).
- `CardSummary` "Key information": location, date, and the next step in one sentence.
- `InlineAlert` (warning) for "Needs info": "We need a site plan before we can review this request." With it, a `Popover` on a tertiary "What is a site plan?" button explains it, with a "Got it" call to action.
- `TabGroup` with Details, Documents, Messages (badge: unread count) and History:
  - Details: the fields as a summary list, reviewers as an `AvatarGroup` (3 people, `max` 2 to show the overflow), and a `Tooltip` on an info icon button beside "Fee" ("Fees are due after approval").
  - Documents: `FileUpload` (drag and drop, several files, PDF, PNG or JPEG, up to 5 MB). Uploads are simulated: each file climbs to 100% over two seconds, then completes; a file named with "fail" fails. Cancel removes the file from the app's `files` (by its id, if `onCancel` gives one) and its row must disappear. A `ProgressBar` "Documents received" shows how many of the 3 required documents are in.
  - Messages: messages as `ListItem`s with an `Avatar` leading and the date as subtext; an unread one has a `BadgeDot` on its avatar. The tabs and their panels must be linked (`aria-controls` and `role="tabpanel"`), through TabGroup if it supports it. A `TextareaField` "Reply" (`showCharacterCount`, max 500) and a Send `Button`; sending adds the message.
  - History: a `List` with the `Check` icon of what happened when.
- `ProcessList` "What happens next" (3 steps).
- `Accordion` "Questions about this permit" (3 items).
- `Rating` "How was applying?" when the request is approved; choosing a rating shows a snackbar.
- `Divider`s between sections.
- A secondary destructive "Withdraw request" `Button` (not for approved requests) opens a `Dialog` (not `Modal`) with its own heading, text, and a `ButtonGroup` (Keep it, Withdraw). Withdrawing sets the status, closes the dialog and shows a snackbar.

### New request (`#/new`)

Four steps now: Contact, Verify, Event, Review.

- Contact: the base fields (the email `InputField` with `type="email"` if Input allows it, else `inputMode: 'email'`), but the phone is `InputPhoneField international` (country list with flags), plus `DateMemorableField` "Date of birth" (required, helper "You must be 18 or older."; under 18 shows "You must be 18 or older to request a permit.") and a `CheckboxOption` "Text me when my request changes".
- Verify: an informational `InlineAlert` "We sent a code to <phone or email>. In this demo the code is 123456." and `OTPInputField` "Verification code" (6 digits, required, controlled through `value` if it has one). Any other code shows "Enter the 6-digit code. In this demo it is 123456."
- Event: the permit `SelectField`; the park is a `ComboBox` with the 25 parks inside a `Field` (label "Park", helper "Start typing a park's name.", required, its `controlId` the ComboBox's id), since there is no ComboBox field; a `DatePickerRange` (label "Event dates", First day and Last day) for filming and special events, showing its error through its own error props (an `InlineAlert` under it only if it has none), else the `DatePickerField`; the `TimePickerField`; the `RadioGroupField` group size; an `InputNumberField` "Vehicles" (0 to 10); a `Slider` "Setup time" (0 to 120 minutes, step 15, marks, formatted "45 min"); and "Amenities you need" as a `ChipGroup` (`overflow="wrap"`, a named group through its own props if it has them, else wrapped in a `role="group"` named by its label) of selectable chips (Electricity, Water, Restrooms, Parking, Picnic tables).
- Review: the summary shows everything, including amenities and the setup time, and the start time as the field shows it (12-hour, "10:30 PM"), not the raw value. `TextareaField` with `showCharacterCount`.
- The step buttons are a `ButtonGroup` (`align="spread"`).
- Sending shows a full-page `Scrim` with a `ProgressCircle` "Sending your request" (large, label below, in a `role="status"` box) in the middle for about a second, both rendered into `<body>` through `Portal` (the scrim blocks clicks and needs no `onClick` if ptrn allows that); then it adds the request, shows "Request <id> was sent. We will email you within 3 business days." and goes to the requests page.

### Parks (`#/parks`)

- `Carousel` "Featured parks" (`itemWidth="min(320px, 85%)"`) of the first 5 parks as outlined `Card`s using `heading` (level 3), `media` (a tinted block with a large park icon) and `footer` (a secondary "Request this park" button to `#/new`). The body stacks the address as a `Truncated` line and "<acres> acres, <neighborhood>". The carousel draws its own `PageControl`, so no second one is added here.
- A two-column layout (one column on phones). On the left, "Neighborhood" as a `Menu` with `role="listbox"`, `aria-labelledby` its heading, `tabIndex={0}` and `aria-activedescendant`, holding `ListItem`s (All, Downtown, Riverside, Oak Hill, Harbor) with `role="option"`, `aria-selected` and `tabIndex={-1}`; the page wires ArrowUp and ArrowDown itself if Menu still has no keyboard handling. Under it "Features" as a `CheckboxGroup` (no field, `aria-label="Features"`): Picnic shelter, Restrooms, Dogs allowed.
- On the right: a live count ("25 parks"), a `Select` (no field, `aria-label="Sort parks"`, `name="sort"`): Name A to Z, Largest first, Smallest first; then the active filters as standalone `Chip`s with a `Close` trailing icon, each named "Remove filter: <name>" through `aria-label` (in a group named "Active filters"), each removing its filter; then a `ListCollection` of the matching parks (heading, description, meta: neighborhood and acreage, tags: features), 4 per page with `Pagination`, or an `EmptyState` "No parks match" with a "Clear filters" call to action.
- "Check a date": a `Calendar` (`minDate` today, labelled "Riverside Park main lawn" if it takes a label) for Riverside Park's main lawn; any day whose date is a multiple of 3 is booked. Choosing a day shows an `InlineAlert`, success "<day> is free. Send a request to hold it." or error "<day> is booked. Try another date.", in a polite live region.

### Help (`#/help`)

Export `HELP_TOPICS` (getting-started, fees, park-rules, faq) from this page; the header's Help dropdown uses it.

- Two columns (stacked on phones): a sticky `NavigationSide` "Help topics" on the left linking `#/help?topic=<id>` with `current` on the open topic; the page scrolls that topic's section (`id="topic-<id>"`) into view when the topic changes.
- `Search` "Search help" (`name="help-search"`, suggestion `items` from 8 article titles, `onSubmit` goes to `#/help?q=<query>`); under it a live sentence naming the matching articles (a trailing "s" is dropped before matching, so "fees" finds "fee"). The header search lands here with its query.
- "Quick tour": 4 steps (Pick a park, Send a request, Upload documents, Get your permit) shown one at a time with Back and Next tertiary buttons around a standalone `PageControl`.
- The article: `Prose as="article"` (Getting started, Fees with a fee table, Park rules with a blockquote) beside a `NavigationInPage` "On this page" reading the article's `h2`s (on the right on desktop, above it on phones). Clicking one of its links must keep the `#/help` route in the address bar, and its sticky position must clear the sticky header.
- A `List` of rules with `CheckCircle` (success) and `Cancel` (error) icons, the "Questions" `Accordion` (`singleOpen`, 3 items), and "Park news" as a `ListCollection` (`condensed`, `dateStyle="calendar"`, 3 dated items).

### Account (`#/account`)

- A profile `Card` (outlined): an `Avatar` (large, initials) in a secondary `BadgeDot`, the name and "Signed in. Permit holder since 2024."
- Two forms side by side (stacked on phones): a `Form` "Sign in" (`legend`, `requiredNote`) with an email `InputField` (`type="email"`; in 0.1.0 Input's `type` only allowed text, number and password, so the demo used `inputProps={{ inputMode: 'email' }}`), a `PasswordField` (`current-password`) and a submit `Button`; and a `Form` "Create an account" with email, a `PasswordField` (`new-password`, `requirements`: at least 12 characters as a function, one uppercase letter as the string `'[A-Z]'`, one number as a RegExp) and a `ToggleOption` "I agree to the park rules" wrapping a `Checkbox`; the submit button is disabled until it is checked. Submitting either shows a snackbar.
- A "Mailing address" `Form` (`large`): a street `InputField`, an `Input` with `mask="zip"` inside a `Field` "ZIP code" (helper "For example, 12345 or 12345-6789"), a country `SelectField` whose options carry a `Flag` (`size={20}`, `aria-hidden`) as `leading`, and a save button.
- Sections, each an `h2` and its controls: "Account type", two `RadioOption`s (A person, An organization, with descriptions) in a `role="radiogroup"`; "Contact me by", `ListItem`s with a `Radio` as `leading` in a `role="radiogroup"`; "Reminders before an event", `ListItem`s with a `Switch` as `trailing`; "Language for emails", a `RadioGroup` (no field, `aria-label`) of English, Español, Tiếng Việt; "Notifications", `ListItem`s with a `Checkbox` leading and a `Badge` count trailing for unread ones.

### Settings (`#/settings`)

The base page, plus a "Calendar" card with a "Week starts on" `SelectField native` (Sunday, Monday), and an "Email signature" card with a `Textarea` in a `Field` "Signature" (its `aria-describedby` set to `characterCountHintId(id)`, `invalid` while `isOverCharacterCount` says it is over) and a standalone `CharacterCount` (max 120) under it. Deleting the requests shows the snackbar "Your requests were deleted."

### Shell fixes the pages rely on

- `RequestDetail` is keyed by the request id, so tabs and the withdraw dialog start fresh for each request; the dialog only opens while the request can still be withdrawn.
- On a page change, focus `main` with `preventScroll` and scroll to the top with `behavior: 'instant'` (ptrn's base styles turn on smooth scrolling, which can leave the new page part way down).
- `src/headerHeight.ts` exports `useHeaderHeight()`, the sticky `.shell-header`'s height kept current with a `ResizeObserver`. App writes it to `--shell-header-height`; `html { scroll-padding-top }` is that plus `--usa-spacing-05` (it clears the header for focused fields and in-page targets), the sticky help topics use it for `top`, and Help passes it to `NavigationInPage` as `scrollOffset`. Keep the extra gap under 8px, since NavigationInPage marks a section current once its heading is within `scrollOffset` + 8px of the top.
- Below 640px: `.mobile-nav` shows (a fixed BottomNavigation reserves its own height in 0.2.0; add padding to `main` only if the end of the page hides under the bar). In 0.1.0 the `Fab` needed CSS to clear the bar and every `BottomNavigation` option needed `iconSelected` (the selected item otherwise showed no icon); do either only if the installed version still needs it.

### Components used only through others

`StylesProvider` (rendered by `UIProvider`), `TabList` (inside `TabGroup`, `SegmentedControl` and `BottomNavigation`), `InputMask` (through `mask`), `ValidationChecklist` (through `requirements`), `FileUploadItem` (inside `FileUpload`), the base controls inside their `*Field` (`DateMemorable`, `DatePicker`, `InputNumber`, `InputPhone`, `OTPInput`, `Password`, `TimePicker`), and `UIProvider` (the root; `Flex`, `Grid` and `Txt` are imported directly everywhere). Name them in `scripts/check-coverage.ts` as covered this way.

### `scripts/check-coverage.ts`

Run with `npm run check:coverage`. Reads the component names from the installed `@ptrn/react/catalog.json`, finds every `@ptrn/react/<Name>` import under `src/`, adds the components listed above as used through others, and prints the components that are not used. Exits 1 if any are missing, so a new ptrn component shows up as a failing check.

## Deployment

`.github/workflows/pages.yml`, "Deploy to GitHub Pages": on push to `main` and manual dispatch; permissions `contents: read`, `pages: write`, `id-token: write`; concurrency group `pages` with cancel-in-progress. A `build` job (ubuntu-latest: checkout v5, setup-node v5 with Node 24 and npm cache, `npm ci`, `npm run build`, upload-pages-artifact v5 with `./dist`) and a `deploy` job (needs build, `github-pages` environment with the page URL, deploy-pages v4). The site is served at `demo.ptrn.iambrian.com` (the CNAME file).

## Docs

- `README.md`: "Permit Center, a ptrn demo": what it is (built with the published ptrn packages from npm, set up as a project outside the ptrn repo would; it uses every component in the installed catalog, in context: the pages and what each one exercises), how to run it (`npm install`, `npm run dev`, http://127.0.0.1:5180), a commands table (dev, build, preview at 5181, typecheck, check:ptrn, check:coverage), and that `.mcp.json` connects an AI assistant to the ptrn MCP server, which answers from the catalog the installed `@ptrn/react` ships.
- `SETUP-NOTES.md`: what it took to build this demo on the installed packages (name their versions), written as it happened: the setup steps; a table of every item in "Known issues to recheck" below with Fixed, Partly fixed or Still there, and what was checked; then every new problem found, most serious first (where it is in `node_modules/@ptrn/react/dist`, what happens, how to reproduce it in this demo, a fix idea, what the demo does about it); then what worked well.

## Known issues to recheck

Found by earlier builds of this demo (1 to 27 in 0.1.0, 28 on in 0.2.0). Check each one against the installed version, in the code and in the browser, and report it in `SETUP-NOTES.md`.

1. Table: `sort: 'date'` left string dates (`mm/dd/yyyy`) unsorted while `aria-sort` changed.
2. Table: clicking a second column added a hidden secondary sort instead of replacing the sort.
3. TimePicker: its screen-reader-only input went from uncontrolled to controlled (a React console warning) when a value arrived; its value format (`HH:mm`) was undocumented; text inserted without key events (paste, dictation) was ignored.
4. InputPhone: bundled every flag's CSS (about 91 KB gzipped) even without `international`; the country list was in ISO code order, opened at the top instead of on the selected country, had no type-ahead, and its button was named "select country code" without the value.
5. Modal: a destructive confirmation focused the destructive button first.
6. SwitchOption (and the other option controls): the description was part of the accessible name.
7. Keyboard handling (`utils/handleKeyDown`) matched `event.code`, so NumpadEnter and some soft keyboards failed (Enter on a Calendar day did nothing).
8. Input: the Clear button was a Tab stop; `type` allowed only text, number and password.
9. Field: a bare `Field` did not connect its helper text or error to an `Input` or `ComboBox` inside it; every Field was an unnamed `role="group"`.
10. FileUpload: removing a file from `files` never removed its row; rejected files could not be removed; `onCancel` gave only the file name; it sorted state in place during render.
11. NavigationInPage: replaced the URL hash (breaking hash routes); its sticky top ignored the app header; `titleLevel` was a string where other components take a number.
12. TabGroup/TabList: no `aria-controls` or tab panels; badges read with no separation ("Messages 1").
13. BottomNavigation: the selected item lost its icon without `iconSelected`; a badge overflowed the bar; it was always a tab list, never links.
14. Fab overlapped a fixed BottomNavigation.
15. Textarea: `wrap="hard"` posted line breaks every 20 characters.
16. NavigationTop: search kept its text after submitting; the bar wrapped Help to a second line at 1024px.
17. Chip dropped `aria-label`; ChipGroup could not be named.
18. OTPInput: `autoComplete="off"` instead of `one-time-code`; a fast insert kept only the first digit; uncontrolled only.
19. InputNumber: the step buttons ignored a plain `click` (pointer handlers only).
20. ListItem: `tabIndex={0}` could not be expressed; Scrim required `onClick`; Select and Search required `name`.
21. Carousel: its slide count ignored native scrolling; side effects in a state updater.
22. Menu: spread `width` onto the DOM; no role or keyboard handling.
23. Calendar had no label; DatePickerRange had no visible label, `errorMessage` or `invalid`.
24. InlineAlert took `informational` but not `info`; Badge and BadgeDot had no success or error color.
25. DateMemorableField named its group "Date" instead of its label; ProgressBar was `aria-busy` at every value; a standalone CharacterCount did not mark its control invalid.
26. Docs: no usage example for Calendar, CheckboxGroupField, Portal, Radio, RadioGroupField, RadioOption, Scrim, SwitchOption, ToggleOption, Truncated or UIProvider.
27. `@ptrn/mcp` `validate_code` flagged HTML such as `<table>` inside `Prose` as raw HTML.

Found in 0.2.0:

28. NavigationInPage set `scroll-margin-top` on the target heading, which adds to the page's `scroll-padding-top`, so the heading landed too low and the clicked section was not marked current; its current-section line was a fixed `scrollOffset + 8px`.
29. Select set `aria-label` to its current label beside `aria-labelledby` (DateMemorableField's month read "- Select -"); DateMemorableField's fieldset and inner group both announced "Date of birth".
30. NavigationTop's second row at 1024px held only "Help"; FileUpload rows with the same file name had the same Cancel name and showed raw status words; TabGroup left the `role="tabpanel"` markup to the app.

## Done means

- `npm install`, `npm run typecheck`, `npm run build`, `npm run check:ptrn` (0 errors) and `npm run check:coverage` all pass.
- `npm run dev` serves the app, and each page works in a browser at desktop and phone (375px) widths, in light and dark: navigation, search and sorting, the full form with its errors and focus moves, the snackbar, theme switching that survives a reload, and the delete dialog.
