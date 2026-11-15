# Design system

Magpie's `laper` style is a copy of Laper's (laper.ai) logged-in app. This document is the
standard every change to it follows, and every app built with it.

## Principles

1. **Copy Laper 1:1 by default.** Its look, geometry, motion and interaction, as its
   components actually run them. A value is copied from what Laper renders (measured under real
   input) or from its bundle's config, never from a token's name alone: Laper's names often
   do not mean what they run.
2. **Deviate only where Laper is visibly wrong**, and only with the owner's approval. Every
   deviation is listed in the register below with its reason. A difference that is not in the
   register is a bug.
3. **Fix at the lowest layer that owns it.** A token, then a recipe, then a primitive. Never in
   a page. If a page needs something no primitive offers, the primitive grows.
4. **Every state is specified.** A control is not done until its rest, hover, focus-visible,
   active, disabled, invalid, loading and open states (whichever apply) match, including
   motion over time. Laper sets many states in JS (an input's glow is an inline style, a
   button's grow is a spring), which only real pointer and keyboard events reveal.
5. **A primitive belongs to no app.** It imports the primitives beside it and packages, never
   an app's modules, and names nothing of an app's in its code. It says nothing in a language
   of its own: the few words it needs are `Labels` (ui/labels.ts), English unless the app gives
   its own, and how a failure is worded is the app's to say (ui/explain.ts).

## Scope

Magpie holds what a different app could install and use as it is. Whatever says which app it
is in stays in that app.

| Magpie's | The app's |
|---|---|
| Role tokens: surfaces, ink, the style's brand and data greens, type, radii, durations, layers | Colours that stand for the app's own things: the brands of what it lists, the palette its series are told apart by |
| Base rules and recipes, each used by a primitive or a state any app's content can be in | Styles only one of its own components needs |
| Primitives: controls, overlays, the shell and the frames of a page, the marks figures are shown with | Components that know its data, and its pages, built from primitives |
| The glyphs the primitives draw themselves (a chevron, a cross, a tick), and the frame icons are drawn in | Its logo, and the icons of its pages and its actions, drawn in that frame |
| The few words a primitive says for itself (`Labels`) | Every word that names its own things, passed to the primitive by its caller |
| How a failure is shown | Why it failed, in its words (`explain`) |

A new entry passes three tests:

1. **It is named for what it is**, never for what one app uses it for: `Meter`, not a quota
   bar; `--color-data`, not an agent's colour.
2. **Everything it shows comes from its caller**: text, icons, colours of the caller's things,
   rows. It reads no app's modules, storage keys or routes.
3. **Nothing in it waits for a use.** A token, a utility or a glyph is here because a primitive
   reads it, or because it is a state any app's content takes (`stale`). What only one app's
   component needs arrives with that component, once it passes the first two tests.

A component that fails them is not turned away for good: its neutral part moves here (the frame,
the mark, the motion) and what names the app stays behind.

The style is its own, not neutral: Laper's green, its typefaces and its motion are what `laper`
is. An app that wants another brand sets the role token in its own stylesheet, after the
imports, and leaves the installed files as they are.

## Architecture

```
registry/laper/styles/tokens.css      reference values (--ref-*, Laper's) → role tokens (@theme), durations, layers
registry/laper/styles/base.css        global rules: squircle corners, selection, scrollbar, focus ring, root size
registry/laper/styles/recipes/*.css   one file per owner: button, field, popup, overlay, data, layout
registry/laper/ui/*                   the primitives, built from recipes and role tokens only
registry/laper/lock/*                 the SHA-256 of every file above, written by the build, and the test that checks them
```

An app installs them with the shadcn CLI as `src/styles/**` and `src/components/ui/*`, byte for
byte, with the lock and its test beside the primitives, and its stylesheet imports Tailwind,
the typefaces, then the stylesheets in that order. Above them the app keeps its own:
components built from primitives only, and pages built from those.

Rules:

- **Tokens.** One meaning per token. Components read role tokens only, never `--ref-*`. A
  token only one recipe needs is declared in that recipe's file, in its own `@theme`, unless it
  is drawn from `--ref-*`, which only tokens.css reads. A new value notes its Laper source
  (variable name, JS key, or the element it was measured on).
- **No loose styling outside the primitives.** An app's components and pages carry no hover or
  transition classes, no arbitrary values (`w-[...]`), no opacity modifiers (`/60`), no `z-`
  numbers, and no raw `<button>`, `<input>`, `<select>` or `<textarea>`.
- **Layers.** z-index goes through `z-(--layer-*)`.
- **Durations** are written `duration-(--duration-fast)` (Tailwind has no duration namespace).
- **Breakpoints.** Viewport breakpoints are for the frame (shell, page, dialog chrome). Inside
  a card or a dialog's body, use container queries (`@md`, `@lg` …): a Section's card and a
  DialogBody are containers.
- **Loading.** What is still to be read is drawn by a component of its own, named for what it
  stands in for (`TableSkeleton`, `RowListSkeleton`, `PageFormSkeleton`): the same frame, its
  figures held by `Skeleton`s, hidden from assistive technology. A primitive's `loading` prop
  is for an action under way (a button, a select), not for content to come.

## Interaction rules

### Saving

- A **choice** (select, switch, segmented control, search-select) saves on change. No button,
  no success toast. A failure shows a danger toast, and the control returns to its saved value.
- **Typed values** (text, numbers) are drafts until one Save, in a footer under the form:
  `px-6 py-4 border-t`, a primary `md` button on the left. On a page (PageForm, which draws it)
  the footer rests at the foot of the panel when the form is short and stays pinned there
  while a long one scrolls, as Laper's settings footer.
- Save is disabled until the form has changed **and** every required field is filled. While
  saving, it shows a spinner and keeps its width.
- After a successful save, a toast confirms it, then the dialog closes or the footer returns to
  disabled. A failure is shown beside the button. A field's own error shows under the field.
- There is no revert. Laper has none.

### Failures

- A failure says why in the app's words, as whoever uses it would put them, never in what a
  library, a driver or a contract check wrote. The app gives those words through UiProvider's
  `explain`.
- A toast or a form whose action failed for a reason the app has no words for says only what
  failed.
- What a section could not read, its card says in place of it, with the one way to put it
  right beside: read it again (Section's `failure`, D35). Why the read failed is for the log.

### Searching

- A search is drawn one way wherever it is (SearchField): the magnifying glass, the field, and
  at its end what the search is doing: a spinner while it searches, or the button that empties
  it.
- What a search found last stays, faded, until the next results come (D33); while the first
  are on their way, skeleton rows stand where they will be. What the search matched is marked
  in each result.
- A search of the server asks once typing has rested for 200ms (`TYPING_MS`), and a request
  typed past is aborted: `useTypedSearch`. Emptying the field ends the search at once and asks
  for nothing, so an earlier search's results never show under a new one.
- Emptying a search-select's field only starts a new search: the choice, saved on change,
  changes on a pick or on Clear, and the field shows it again when it loses focus.
- A choice in a page's header is a pill naming it, opening a card with the search at its head
  (a search-select's `pill`, a TreeSelect), or holding a few fields (a Popover). It applies as
  it changes.
- The command palette opens what is found rather than choosing it: each result is a link, so
  Cmd or Ctrl with a press, or with Enter, opens it in a new tab.

### Dialogs

- A dialog has a footer only when its fields are drafts. The footer holds the one Save, and
  nothing else saves the drafts. An action on what the dialog edits that is not a save of
  them (a delete, a revoke, dropping a value set here for the default) is an irreversible
  action, below, never a second button beside the fields.
- A dialog whose controls take effect as they change, or that only shows things, has no footer.
- Pressing the backdrop closes a dialog that has no footer. A dialog with a footer stays open,
  so its drafts are not lost (D11).
- An irreversible action is a filled red danger button in its own row of a section of such
  actions. Pressing it opens a confirm dialog (Cancel and the danger action on the right,
  Cancel focused). Only those two answer it: neither Escape nor a press on the scrim closes it,
  as Laper's.

### Buttons

- Only filled buttons (primary, danger) grow under the pointer (1.02) and give under a press
  (0.98), on Laper's measured curve (`--ease-press`, 480ms: a tenth of the way by 300ms, then
  the rest), and the round close button does the same on a spring of its own. Outlined, ghost
  and pill buttons stay still.
- A disabled button fades to 60%, shows the not-allowed cursor, and shakes when it is clicked
  (D12).

### Layout

- A **settings row** (SettingRow) sets its name and control side by side whenever the card
  fits both (the card's `@sm`, 384px, a dialog's card included): the control starts at
  Laper's width and gives way only once the name would drop below 112px. Only a phone's
  card stacks them. The label stands on the field's middle, the hint under it (D1).
- A **page header** keeps its title and actions on one row; where the actions do not fit
  beside the title (a phone), they wrap onto lines of their own under it, at the end. Nothing
  in it scrolls sideways.
- A **menu** is one of Laper's two kinds, chosen by `kind`: an action menu (its card menus),
  icons before the actions on rows 33px tall, or the account menu (its user menu), 256px wide,
  a header with the avatar and name, then the actions with their icons at the row's end on rows
  34px tall (an 18px line).
- A **table of more than 10 rows shows a page of them** (Table does this itself): Laper's
  Pagination at the card's foot, under a line. The rows shown out of how many on the left;
  on the right the rows to a page (10, 25, 50, 100; Laper's invoices fix it at 10 and leave
  the choice out) and the joined controls: first, previous, the page's number to type over,
  next, last. Where the card is narrower than the row, the controls go under the count (D28).
  A table whose rows change in number opens on its first page again.
- A **list read a page at a time** keeps its page in the URL (PaginationLinks, as a Table's
  `foot`): each step is a link, a list of one page has no foot, and the page size is fixed.
- A **log read from its newest end** (each page what came before the last entry shown) grows
  downwards instead: a button under its last entry brings the next older ones, kept with those
  shown. A new entry would move every page's numbers along, so it has none to link to.
- The **phone drawer** ends with the account (avatar and name), with a sign-out button at its
  end when there is a session to end.

## Deviation register

Each entry names what Laper does, what we do instead, and why. Every one was approved by the
owner.

| # | Where | Laper | Ours | Why |
|---|---|---|---|---|
| D1 | Settings row label | Top-aligned beside a 36px field, so it rides high | Centred on the field's middle, hint under it | Laper's looks misaligned |
| D2 | Secondary text `ink-2` | #6b7370 (4.29:1 on the canvas) | #676f6c | 4.5:1 contrast on every surface |
| D3 | Focus ring | Browser blue on most controls, brand ring on a few | Brand ring (2px, brand 40%) on every control | Laper is inconsistent, and the blue clashes |
| D4 | Reduced motion | Ignored (framer `reducedMotion: "never"`) | Honoured everywhere | Accessibility |
| D5 | Error colour | `text-error` points at an undefined `--error`, so error text renders black | `danger-fg`, plus a red invalid state on fields | Laper bug |
| D6 | Keyboard | Escape on a select closes the whole dialog; menus don't return focus; segments ignore arrow keys | Escape closes only the popup; focus returns to the trigger; arrow keys work | Laper bugs |
| D7 | Phones | Settings modal fixed at 900px; the drawer covers its own close control | Dialogs fit the screen; the drawer has its own bar with a close button | Laper is unusable there |
| D8 | Loading button | Widens to fit the spinner | Keeps its width | No layout shift |
| D9 | Chart readout | Built, but its opacity never leaves 0, so it never shows | Shown, as Laper's code intends | Laper bug |
| D10 | Smallest text | 10px hints and errors in dialogs, and the command palette's group names | 12px | Legibility |
| D11 | Backdrop press | Closes every dialog, even with unsaved drafts | Closes only dialogs without a footer | Drafts are not lost |
| D12 | Disabled button | No fade; not-allowed cursor; shakes on click | Laper's cursor and shake, plus a 60% fade | A disabled button should read as disabled |
| D13 | Default theme | Light | Follows the system | Owner's choice |
| D14 | Collapsed sidebar | Forgotten on reload | Remembered (localStorage) | Same as our other remembered UI state |
| D15 | Selection in dark | Deep green at 15%, nearly invisible on the dark page | Bright green at 15% in the dark scheme | Visibility |
| D16 | Multi-series chart | Dithered area, never shown with several series | Dithered areas stacked (Laper's `stackType: "stacked"`) | Laper has no multi-series precedent |
| D17 | Rank keycaps | Gold, silver and bronze | Keycap form; the active one in the brand, the rest neutral | Order means "active", not a podium |
| D18 | Current sub-page | Settings modal: invisible tint | Laper's project-settings style (brand 10% fill, brand text) | The current page must be visible |
| D19 | Table header | Billing table and cast table disagree on where column names go | Billing table: names inside the card, the card scrolls | Pick one; this one keeps the card's corners round |
| D20 | Usage meter | (no precedent: what is metered is the app's own) | Fills with what is used, as Laper's usage meters do; red near the limit | Copy Laper's meaning |
| D21 | Toast title | Names the kind ("Success" / "Error"), what happened in the line under it | Names what happened ("Copied"), the detail under it | The title alone tells the outcome |
| D22 | Stacked chart hover | (no precedent: Laper's single-series chart glows the hovered line) | No glow on stacked areas | A glow on one band of a stack reads as a different total |
| D23 | Form Save | Always pressable | Disabled (faded, D12) until the form has changed and every required field is filled | Saving nothing is never offered |
| D24 | Paper card | Opens its script; fans its sheets and grows under the pointer | Still: same sheets, no hover | A paper that opens nothing must not move as if it did |
| D25 | Side-panel entry | Rank and avatar, name over a quiet line, 12px in | Name with the quiet line at the end of its row, in the panel's gutter | No rank or avatar to hold the inset; a side entry must stay shorter than the main panel's papers |
| D26 | Paper size | 180px wide, a dashed binding strip down the left edge | 240px wide, still at least A4 tall, no binding | A paper holding a name and its meters needs the width: the name on one line, bars long enough to read |
| D27 | Page width | Content runs the panel's full width, cards from the start | Header and content one column at most 1024px (`--container-page`), centred in a wider panel | Charts, heatmaps and figure rows lose their shape stretched across a wide screen |
| D28 | Pagination on a narrow card | The row never wraps: it shares the table's least width (620px) and scrolls sideways with it, so on a phone the controls are off screen | The controls go under the count, and the row stays outside what scrolls | The way to the next page must be in view without scrolling for it |
| D29 | Colour picker's layout | 37 colours on a honeycomb, three rings round the middle one | One in the middle and the rest in one ring, neighbours Laper's distance apart; with six round the middle it is Laper's first ring | A palette as large as a chart can tell apart at one lightness, nine, fills no honeycomb: on its lattice the lens is lopsided |
| D30 | Caret in a moving field | Measured as focus arrives, then only at each turn of the blink (500ms), so in a field an animation carries the bar stays where the field was for up to half a second | Drawn every frame while a CSS transition or animation of what holds the field runs | The bar is seen off the text it marks, in every popup that opens with its search in it |
| D31 | Shortcut keys | The command palette's field names Cmd on every platform | Cmd on a Mac, Ctrl elsewhere | The key named is the key to press |
| D32 | Command palette's place | Centred in the window, so the field typed into moves as the list under it grows and shrinks | Hangs from 12% of the window's height; fills a phone's screen, without the foot naming keys | The field stays put while one types; a phone has no keys to name |
| D33 | Results while searching | What was found last, unmarked, until the new results replace it | Faded to 60% until then | What is shown is seen to be on its way out |
| D34 | Timeline ruler | The arrangement ruler only measures; nothing is chosen from it | The same ruler, chosen from by pointer or arrow keys (a slider to assistive technology), the step chosen shaded in the data's green from its names down, its foot barred | One control, not a slider over a ruler naming the same steps twice |
| D35 | What could not be read | Its data cards centre the reason in the error colour, the way to reload under it | That it could not be read, in grey where the content would start, the way to read it again at the line's end; the reason not shown | Red is for what is destructive or wrong; the reason is nothing the viewer can act on |

## Verifying parity

Measurements and audit reports live outside the repo, in `~/.config/quotapilot/laper-research/`
(see its README). `work/parity/lib.mjs` drives Laper and an app with real input over CDP and
samples computed styles frame by frame. After a change, re-run the probes for the components it
touched, and compare against the reports in `ui/parity/`.
