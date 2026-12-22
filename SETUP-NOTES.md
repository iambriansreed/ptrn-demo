# Setting up ptrn in a new project

What it took to rebuild this demo from `PROMPT.md` on the latest published packages, on 2026-12-22: `@ptrn/react` 0.2.0, `@ptrn/mcp` 0.1.1, and `@ptrn/styles` and `@ptrn/icons` 0.1.0 (they have no newer release). The repo was emptied down to `PROMPT.md` first. Written as it happened: the setup, then a recheck of every problem found in 0.1.0, then what is new, then what worked well. File paths below are under `node_modules/@ptrn/react/dist/`.

## The setup

1. **Install.** `npm install @ptrn/react@latest @ptrn/styles@latest @ptrn/icons@latest react@19 react-dom@19` and `npm install -D @ptrn/mcp@latest` plus the build tools. Everything resolved from npm on the first try, with one copy each of styles and icons (deduped under `@ptrn/react`). npm now prints an "install-scripts" warning for `fsevents` (Vite's file watcher); it is npm's new install-script approval, not ptrn, and nothing needs it on macOS.
2. **Fonts, provider, `<body data-ptrn>`.** Unchanged from 0.1.0: `fonts.latin.css` in `main.tsx`, `UIProvider` at the root (it renders `StylesProvider` itself), `data-ptrn` on the body.
3. **Source.** The pages are the ones `PROMPT.md` describes. Where the prompt carried a workaround for 0.1.0, the 0.2.0 API was used instead (below), so the demo now has fewer workarounds than it did.
4. **Checks.** `typecheck`, `build`, `check:ptrn` (0 errors, 0 warnings: the Prose false positive is gone) and `check:coverage` (106 of 106 components used, 12 through another component) all pass.
5. **Browser.** Every page at 1280px, 1024px and 375px, light and dark: no horizontal overflow, no console errors or React warnings.

The upgrade is backward compatible for this app: the 0.1.0 source type-checked against 0.2.0 with no changes.

## 0.1.0 problems, rechecked

| # | Problem in 0.1.0 | 0.2.0 | What was checked |
| --- | --- | --- | --- |
| 1 | Table `sort: 'date'` did not sort `mm/dd/yyyy` strings | Fixed | The demo's own comparator was removed; Date sorts both ways. |
| 2 | A second sort column added a hidden secondary sort | Fixed | Sorting by Date, then Location leaves only Location with `aria-sort`. |
| 3 | TimePicker: uncontrolled warning, undocumented `HH:mm`, paste and dictation ignored | Fixed | No warning; pasting "10:30 PM" and an `insertText` of "9" both set the time. The review step now shows "9:30 PM" instead of "21:30". |
| 4 | InputPhone: every flag bundled; country list in code order, opened at the top, no type-ahead, unnamed value | Fixed | The list is sorted by name, virtualized, opens on United States, and "m" jumps to Macau; the button is "Country code, United States of America +1". Flag loads lazily (see "Size" below for why the demo still ships it). |
| 5 | Modal focused the destructive button first | Fixed | "Delete all requests?" opens on "Keep them". |
| 6 | Option controls put the description in the name | Fixed | SwitchOption's name is "Dark mode"; the description is `aria-describedby`. |
| 7 | Keys matched `event.code` | Fixed | Return chose a Calendar day; a `keydown` with `key: 'Enter'`, `code: 'NumpadEnter'` did too. ComboBox took ArrowDown and Return. |
| 8 | Input: Clear was a Tab stop; no `email` type | Fixed | Clear is `tabIndex=-1`; Tab from the name went straight to the email; `type="email"` works, so the `inputMode` workaround is gone. |
| 9 | Bare Field did not describe its control; unnamed groups | Fixed | The ZIP `Input` and the park `ComboBox` are described by their helper text. The only unnamed `role="group"` left is DateMemorableField's `<fieldset>`, which its legend names. |
| 10 | FileUpload kept removed rows; `onCancel` had no id | Fixed | Two files named `site-plan.pdf` and a rejected `notes.txt`: cancelling the second PDF removed only it (by id), and the rejected row could be removed too. |
| 11 | NavigationInPage broke hash routes; sticky top ignored the header; string `titleLevel` | Fixed, with one new problem | The address stays `#/help`; `headingLevel={2}` works; `scrollOffset` moves the sticky top. See "NavigationInPage doubles the scroll offset" below. |
| 12 | Tabs had no panels; badges read with no separation | Fixed | Options take `id` and `panelId` (becomes `aria-controls`); the badge reads ", 1 unread" with `badgeLabel`. The app still renders the `role="tabpanel"` itself. |
| 13 | BottomNavigation: no selected icon, badge overflow, tabs only | Fixed | With an `href` on every option it is a `nav` of links with `aria-current="page"`; the selected icon shows without `iconSelected`; the badge sits on the icon inside the bar. |
| 14 | Fab overlapped BottomNavigation | Fixed | The demo's CSS lift was removed; the Fab ends 16px above the bar at 375px. The fixed bar also reserves its own height, so the demo's `main` bottom padding was removed too. |
| 15 | Textarea `wrap="hard"` | Fixed | No `wrap` attribute. |
| 16 | NavigationTop kept search text; Help wrapped at 1024px | Search fixed; layout changed | The field is empty after a search. At 1024px a crowded bar now gets a deliberate second row, but it holds only "Help", centered on its own (minor, see below). |
| 17 | Chip dropped `aria-label`; ChipGroup unnamed | Fixed | Filter chips are named "Remove filter: Picnic shelter"; ChipGroup takes `aria-labelledby`, so the demo's wrapper `div` is gone. |
| 18 | OTPInput: `autoComplete="off"`, fast insert lost digits, uncontrolled | Fixed | The first cell is `one-time-code`; typing "123456" at once filled all six; `value` works. |
| 19 | InputNumber buttons ignored `click` | Fixed | `button.click()` on "Increase value" stepped 0 to 1. |
| 20 | ListItem `tabIndex={0}`; Scrim required `onClick`; Select and Search required `name` | Fixed | `tabIndex ?? default`; `<Scrim visible blocking />` makes `#root` inert while the request sends and releases it after. |
| 21 | Carousel ignored native scrolling | Fixed | Scrolling the track to the end reads "Slide 5 of 5" with Next disabled. |
| 22 | Menu spread `width` onto the DOM; no role or keys | Partly | `width` stays off the DOM, and the docs now say Menu is only the box. Keyboard and role are still the app's job (the demo wires them). |
| 23 | Calendar and DatePickerRange labels and errors | Fixed | The grid is named "Riverside Park main lawn December 2026"; DatePickerRange has a visible "Event dates" label and shows its error, so the demo's InlineAlert is gone. |
| 24 | InlineAlert `info`; Badge colors | Fixed in the types | Not exercised beyond type-checking. |
| 25 | DateMemorableField group name; ProgressBar always busy; CharacterCount | Mostly fixed | The group is "Date of birth"; ProgressBar is `aria-busy="false"` at 100%; CharacterCount's docs say to mark the control, and the demo does with `isOverCharacterCount`. The month select still carries `aria-label="- Select -"` beside its `aria-labelledby` (see below). |
| 26 | No usage examples for 11 components | Fixed | All 11 have a `usage` entry in `catalog.json`. |
| 27 | `validate_code` flagged `<table>` in Prose | Fixed | `check:ptrn` reports 0 warnings. |

## New problems in 0.2.0

### NavigationInPage doubles the scroll offset with `scroll-padding-top`

- **Where:** `components/NavigationInPage/NavigationInPage.js`, lines 150 to 152.
- **What:** on a click it sets `scrollMarginTop = scrollOffset` on the target heading as an inline style, then calls `scrollIntoView`. The browser adds the page's own `html { scroll-padding-top }` to that margin, so an app that already clears its sticky header that way (the usual way, and what makes focused form fields clear it) lands the heading a header's height too low. The current-section line is `scrollOffset + 8px`, so the heading is never past it, and the link you clicked is not marked current: clicking "Park rules" left "Fees" current. The inline style also stays on the app's heading afterwards.
- **Repro:** `#/help`, remove the `.help-prose h2 { scroll-margin-top: 0 !important }` rule from `src/app.css`, click "Park rules" under "On this page".
- **Fix idea:** scroll with `window.scrollTo` to the heading's position minus `scrollOffset` (ignoring scroll padding), or skip the margin when the scroller has `scroll-padding-top`; don't leave a style on the app's element.
- **Demo:** `!important` resets the margin on the help headings, and the page's scroll padding is kept within 8px of the header height so the heading crosses the current-section line.

### The 8px current-section margin is not adjustable or documented

The current-section line is `scrollOffset + 8` (line 112, a literal `8`). An app whose scroll padding leaves more than 8px under its header (spacing-2 is 16px) never gets the clicked section marked current. The `scrollOffset` docs should say so, or the line should follow where the heading actually lands.

### Smaller

- **The month select's name repeats the placeholder.** `components/Select/Select.js` line 115 sets `aria-label` to the current label as well as `aria-labelledby` (field label plus value), so DateMemorableField's month is "Month - Select -" with an `aria-label` of "- Select -". The `aria-label` is ignored, but it is dead weight and confuses tools: the browser pane's accessibility search lists the control as "- Select -".
- **DateMemorableField announces its label twice.** The `<fieldset>` legend and the inner `role="group"` are both "Date of birth".
- **NavigationTop's second row holds one item.** At 1024px with four primary items, two secondary links and search, only "Help" moves to the second row, centered under the others. A "More" menu, or moving the secondary links first, would read better.
- **Two FileUpload rows with the same file name have the same button name** ("Cancel site-plan.pdf" twice). Adding the size or position ("Cancel site-plan.pdf, 2 of 2") would tell them apart.
- **FileUpload rows still show raw status words**: "complete 100%", "error File type not accepted".
- **TabGroup does not render panels.** Linking works through `panelId`, but the app still writes the `role="tabpanel"` element, its id and `aria-labelledby` by hand; a `TabPanel` component would make the right markup the easy path.
- **Menu still needs app keyboard code** to be a listbox (now documented, so this is a missing feature rather than a bug).

## Size

The main chunk is 1,264 KB (350 KB gzipped), about the same as on 0.1.0. InputPhone now loads `Flag` lazily (`components/InputPhone/InputPhone.js` line 52), but this demo also imports `Flag` directly for the country select on Account, so the flag sprite lands in the main chunk anyway. An app whose only flags are in an international phone field would now load them on first use. Each non-default theme is still its own 36 KB chunk.

## What worked well

- Every one of the 27 items above was looked at, and 22 are fully fixed; the demo dropped eight workarounds (date comparator, `inputMode` email, `iconSelected`, Fab CSS, `main` bottom padding, ChipGroup wrapper, DatePickerRange InlineAlert, Scrim `onClick`).
- 0.2.0 kept the 0.1.0 API working: the old source type-checked unchanged, and the deprecated `titleLevel` still works next to the new `headingLevel`.
- The new docs answer the questions the demo used to work around: BottomNavigation explains links versus tabs, Menu says it is only a box, CharacterCount says to mark the control, NavigationInPage explains `updateHash`.
- `check:ptrn` and `check:coverage` ran unchanged against the new catalog.
