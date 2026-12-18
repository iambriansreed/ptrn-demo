# Setting up ptrn in a new project

What it took to build this demo on ptrn 0.0.1, written as it happened: the steps, then every problem found, most serious first. Each problem says where it is, what happens, and what the demo does about it.

**Status:** every problem below is fixed on ptrn's `main` (not yet released) except two: there is still no header component, and the Vite reload under "Development" is normal Vite behavior. The demo is packed from that build and its workarounds are gone. Each fix is noted under its problem.

## The setup

1. **Install.** ptrn is not on npm, so `npm install @ptrn/react` fails. The demo packs `@ptrn/styles`, `@ptrn/icons`, `@ptrn/react` and `@ptrn/mcp` from `../ptrn` into `vendor/` and installs the tarballs. npm put one copy of styles and icons under `@ptrn/react`, as it should.
2. **Fonts.** `import '@ptrn/styles/fonts.latin.css'` in `src/main.tsx` (the Latin-only set; the app is in English).
3. **Providers.** `<UIProvider>` around the app and `<StylesProvider />` inside it (`src/App.tsx`).
4. **`<body data-ptrn>`** in `index.html`. Not in any consumer doc at first (see below), found by reading the docs site's own `index.html`.
5. **Theme memory.** `src/theme.ts` saves the chosen theme, and `UIProvider`'s `defaultTheme` starts on it, else on the system's light or dark setting.
6. **Components.** One import path per component, `*Field` variants for labelled controls, `Flex` and `Grid` for layout, `Txt` for text, icons from `@ptrn/icons/<Name>`.
7. **Custom CSS.** Only the page shell (`src/app.css`), using tokens only.
8. **Checks.** `npm run check:ptrn` runs `validate_code` from `@ptrn/mcp` over every component and stylesheet. It reports 0 errors and 0 warnings.
9. **AI tools.** `.mcp.json` runs the ptrn MCP server the way `DESIGN.md` says.

Everything was found by looking things up in the `catalog.json` that `@ptrn/react` ships, reading the shipped `.d.ts` files, and running the app in a browser at desktop and phone widths.

## Crashes

### Text that gets cut short crashes the whole app

`Truncated` (used by `Snackbar`, `ListItem`, `Tag` and `FileUploadItem`, so also by checkbox options, select options and the phone field's country list) goes into an endless re-render when its text does not fit. React stops it with "Maximum update depth exceeded" and the whole page goes blank.

Seen three ways:

- A `Snackbar` with the text "Request PC-1059 was sent. We will email you within 3 business days." at desktop width. A short message is fine.
- A `CheckboxGroupField` option labelled "I will follow the park rules and leave the site as I found it." at phone width (375px). The page crashes as it renders.
- Opening `InputPhoneField`'s country list at phone width. Fine on desktop.

Why: when the text measures as cut short, `Truncated` wraps its span in a `Tooltip`, which mounts a new span. `useMutationObserver` re-ran on every render, because its effect depended on a new callback and a new options object each time, so it measured the span that had just been removed (0 wide). The tooltip came off, the span was swapped back, and it started again.

**Fixed in ptrn** (on `main`, not yet released): `Truncated` no longer watches its text. It checks whether the text is cut short when the pointer or focus arrives, as the web components and Fluent UI's overflow tooltips do, so its span is never swapped and nothing re-renders until someone points at it. The tooltip is rendered beside the text (through a `useTooltip` hook that `Tooltip` now shares) the first time it shows, so a list of 227 countries adds no tooltips until one is hovered. The demo is packed from that build and uses `Snackbar` and `InputPhoneField` again. All three cases above render without a crash.

## Accessibility

### Select, date and time fields lose their labels

`SelectField`, `DatePickerField` and `TimePickerField` render a `<label for>` with the field's label, but their control also carries its own `aria-label` ("Select one", "Enter or choose date", "Time picker"), and `aria-label` wins. A screen reader announces both selects on the request form as "Select one".

**Fixed in ptrn** (on `main`, not yet released): a control inside a `Field` with its id is now named by the label. `Select` reads as the label and then its value ("Permit (Required) Park shelter"), the date input by its `<label>`, and the time picker group through `aria-labelledby`. `InputNumber`, `InputPhone` and `OTPInput` had the same problem and are fixed too. The demo no longer passes `aria-label` to its fields. `@ptrn/web` still has the old behavior.

### Fields cannot say what they are for

`InputField`'s `autoComplete` only took `'off'` or `'on'`, so a field could not say `name`, `email` or `tel`. Browsers autofill less reliably, and it fails the accessibility guideline that asks inputs to identify their purpose.

**Fixed in ptrn**: it takes any autocomplete token, and the demo uses `name` and `email`. `InputPhoneField` and `Password` forced `autocomplete="off"`; they now default to `tel-national` and `current-password` and take an `autoComplete` prop, so the phone number can be autofilled.

### Snackbar takes focus

`Snackbar` trapped focus by default. A status message should be announced without moving focus. Its timer also restarted whenever the parent re-rendered with a new `onClose` function.

**Fixed in ptrn**: focus stays put unless you set `focusTrap` (which replaces `disableFocusTrap`), and the timer ignores a new `onClose`. The demo's `Snackbar` passes an inline `onClose` and closes on time.

### Focus is lost after deleting requests

The "Delete all requests" button is disabled once there are none, so when the dialog closes after deleting, it cannot take focus back and focus falls to the page body. This is the demo's own doing, but `Modal` has no way to say where focus should go instead.

**Fixed in ptrn**: `Dialog` and `Modal` take `returnFocus`, an element or a function that returns one, used instead of the opener when it can take focus. The demo sends focus to the "Your data" card after a delete; "Keep them" still returns it to the button.

## Setup and docs

- **`<body data-ptrn>` is required and undocumented.** It turns on the page font, background, text color and plain link styles (`body[data-ptrn]` in the base styles). Without it, text outside a component, and the time picker, render in Times. Neither `DESIGN.md` nor either package README mentions it. **Fixed:** the React README, the docs site's Get started and Styles pages, `DESIGN.md` and the MCP guide all say to add it.
- **`useUIContext` comes back as `any`.** Its published type names `import("-/utils/uiContext")`, the library's internal path alias, which a project cannot resolve. **Fixed:** the build rewrote only single-quoted aliases, and tsc writes inferred import types with double quotes; it now rewrites both, and fails when a declaration file imports something that does not resolve. The demo's `useUI()` wrapper is gone.
- **No way to start on a saved theme.** `UIProvider` always starts on `default` and takes no starting theme, so restoring a saved choice needs a layout effect. **Fixed:** `UIProvider` takes `defaultTheme`, and the demo's `RestoreTheme` is gone.
- **Install instructions disagree.** The React README says install `@ptrn/react` alone (styles and icons come with it). `DESIGN.md` says install all three. **Fixed:** every doc installs all three.
- **Setup is only in `DESIGN.md`.** The React README does not mention `UIProvider` or `StylesProvider`, and its "Testing" section is for library maintainers but ships to everyone. **Fixed:** the README has the full setup, and the testing note moved to `CONTRIBUTING.md`.
- **No header component.** `TopNavigation` is not released, so the header is hand-built from `Flex` and `Link`. **Still open:** a new component, not a fix.
- **`Card`'s usage example** imports from `'@ptrn/react/card'` (lowercase), which does not resolve. **Fixed**, along with the same mistake in `Skeleton` and `Breadcrumb`.
- **`Modal`'s `description` is never shown.** It is required, but it only sets `aria-description`; visible text goes in `children`. The prop's docs say so, but the name invites the mistake this demo made. **Fixed:** it is optional, its docs say it is not shown, and an empty one no longer sets `aria-description`.
- **"Only pass props the component documents"** (`DESIGN.md`) rules out a submit button: `Button` documents no `type`. `type="submit"` works, because `Button` passes native attributes on to its `<button>`. **Fixed:** `Button` documents `type` (default `button`), and the rule now allows the attributes of the element a component passes them on to.

## Tokens

- **The font weight tokens are not CSS weights.** `--theme-font-weight-*` hold Figma style names in quotes (`"bold"`, `"extra bold"`, `"regular"`). `font-weight: var(--theme-font-weight-bold)` is invalid and the browser drops it. The components use numbers instead. The demo uses `700`. **Fixed:** they are numbers now (`--theme-font-weight-bold: 700`).
- **`--theme-global-focus-style` is `"solid"`**, quoted, so it is invalid in `outline-style` too. **Fixed:** it is `solid`, and so are the other keyword tokens.
- **No `--theme-color-primary`.** Only `-lighter`, `-light`, `-medium`, `-vivid`, `-dark`, `-darker` and so on. The obvious first guess does not exist. **Fixed in the docs and checks:** the styles README, `DESIGN.md` and the MCP guide say the base step is `-medium`, and `validate_code` reports the bare name as an unknown token and suggests `-medium`.

## Components

- **`Snackbar` is 600px wide on every screen.** Its content box has a fixed `width: 600px` and no maximum, so on a phone (375px) it is centered off both edges and its text starts off screen. **Fixed:** it is `min(600px, 100%)` wide; at 375px it sits 8px from each edge.
- **Short text only, in several places.** `Snackbar` text, checkbox and radio option labels, and select options stay on one line and are cut short with an ellipsis, with the full text in a tooltip on hover or focus. On a phone that tooltip is out of reach, so the agreement "I will follow the park rules and leave the site as I found it." showed as "I will follow the park rules and leav...". The demo keeps its `Snackbar` messages short ("Request PC-1059 was sent.") and gives the agreements short labels with the sentence in the description, which wraps. **Fixed:** `Snackbar` text and checkbox and radio option labels wrap (`ListItem` has a `truncate` prop, on by default, which the options turn off). The demo's agreements are their full sentences and its confirmation is "Request PC-1059 was sent. We will email you within 3 business days.", both readable on a phone. Select options still truncate with a tooltip, which suits a list of short names.
- **`Truncated` missed text that was cut short later** (fixed with the crash above). It measured when its text mounted and when the text changed, not when the layout did, so at phone width "Democratic Republic of the Congo" in the phone field's country list was cut short with no tooltip. Measuring on hover shows it.
- **The z-index layers are not tokens.** ptrn's CSS defines `--z-index-navbar`, `--z-index-dropdown` and others, but the catalog does not list them, so `check:ptrn` rejects them. A `Switch` input sits at `z-index: 2` and showed through the demo's sticky header (which had `z-index: 1`). The header now uses `700`, the value of `--z-index-navbar`. **Fixed:** the catalog lists all ten as tokens of kind `z-index`, each with what it is for, and the header uses `var(--z-index-navbar)`.
- **`Flex` does not stretch.** It defaults `align-items` to `flex-start` where CSS defaults to `stretch`, so the children of a column `Flex` shrink to their content. Every column `Flex` in the demo passes `align="stretch"`. **Fixed:** `Flex` leaves `align` to CSS, and the demo's six `align="stretch"` are gone.
- **`SearchBar` is autocomplete only.** With no `items` it answers every query with a "No results found" list, which covered the page's own empty state. The demo filters with `Input` and a search icon instead. **Fixed:** with no `items` it shows no list. The demo keeps its `Input`, which is all a filter needs.
- **An empty `TimePicker` shows "12:00 AM"**, so an optional time nobody chose looks chosen. **Fixed:** it shows `--` in each part, read as "Empty".
- **`Table` on a phone** scrolls sideways inside its box, which is fine, but its page buttons sit at the far right of the scrolling area, off screen until you scroll the table. **Fixed:** only the table scrolls; the page buttons sit below it at the box's width and wrap.
- **ptrn's styles win ties.** `StylesProvider` adds them after the app's own CSS and they are not in a cascade layer, so an app rule with the same specificity loses. The demo's current-page style on nav links had to add `[data-ptrn='link']` to win. **Fixed:** ptrn's styles go into `<head>` before the app's own, so the app wins a tie.

## Size

- **All 14 themes ship in the bundle.** `StylesProvider` imports every theme (about 515 KB), the component CSS (261 KB) and the tokens (141 KB) as JavaScript strings. The demo's bundle is 1.1 MB (204 KB gzipped). `@ptrn/react` already exports plain stylesheets (`@ptrn/react/styles/*.css`) and `@ptrn/styles` has one file per theme, but nothing says how to use them in place of `StylesProvider`. **Fixed:** `StylesProvider` loads the default theme and its dark version at once, and each other theme from its own 36 KB chunk the first time the app switches to it (a `themes` prop loads others up front). The demo's bundle is 843 KB (194 KB gzipped). The React README now shows the plain-stylesheet setup.
- **`fonts.css` emits 360 font files** into the build. Browsers only download the ones a page uses, so this costs build output, not page weight. **Fixed:** `@ptrn/styles/fonts.latin.css` has only the Latin subsets; the demo uses it and its build has 18 font files.

## Tooling

- **`validate_code` only reads TSX.** A stylesheet that uses a token that does not exist passes. The demo's `check:ptrn` adds a stylesheet check, and it caught a real mistake (`--theme-color-primary`). **Fixed:** it takes `language: "css"`, and reports a ptrn token that does not exist (`unknown-token`, with the nearest name) in TSX and CSS alike. `check:ptrn` passes its stylesheets through it and has no checks of its own.
- **`validate_code` warns on native attributes** a component passes through, like `type` on `Button`. **Fixed:** each component in the catalog names the element it passes attributes to, and that element's attributes pass.
- **The catalog names types without their shape.** `TableColumn`, `SelectOption` and `ProgressionStepperItem` appear as names only; their fields had to be read from the `.d.ts` files. **Fixed:** `get_component` lists their fields under `types`.
- **Two TypeScripts.** A new Vite app gets TypeScript 7; `@ptrn/mcp` needs 5.9 for its parser. npm installs a private 5.9 for it, so both work. The MCP README now says so.

## Development

- **Adding a ptrn import while the dev server runs** makes Vite re-bundle its dependencies and reload. The page loaded before the reload can log "Invalid hook call" from two copies of React. A reload clears it. This is normal Vite behavior, met more often because every component has its own import path. **Not a ptrn bug.** The same goes for `npm run ptrn:update` while the dev server runs: restart it, or it serves the old packages.

## What worked well

- The shipped `catalog.json` answered almost every question: props, allowed values, defaults, import paths and examples, for the exact installed version.
- `validate_code` ran from a two-line script and checks against the installed version.
- Themes: switching among all 7 themes and their dark versions changed everything at once, and the token-only stylesheet followed.
- Fields: required markers, helper text and error messages all render from props, and errors are linked to their inputs with `aria-errormessage`.
- `Table` sorting and paging, `Tag` colors, `BannerAlert` (announced as an alert), switches with `role="switch"`, and keyboard support in `Select` needed no extra work.
