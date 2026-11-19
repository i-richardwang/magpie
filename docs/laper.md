# The laper style

Magpie's `laper` style is a copy of Laper's (laper.ai) logged-in app. This document is the
standard every change to it follows, and every app drawn by it. What it shares with every
other style, and what belongs in Magpie at all, is in `docs/contract.md`.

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
5. **What every style promises is the contract's.** Where a primitive is one the contract
   names, what it takes and how it behaves are settled there, and here only how it is drawn.

## Architecture

```
registry/styles/contract/roles.css    the contract's role names, declared to Tailwind once for every style, which the app imports after Tailwind
registry/styles/laper/index.css       the style's sheet an app imports: the typefaces, then the sheets below, in this order
registry/styles/laper/tokens.css      laper's token names; their values: reference values (--ref-*, Laper's) → role tokens, durations, layers
registry/styles/laper/base.css        base rules, on laper's root and under it: squircle corners, selection, scrollbar, focus ring, root size
registry/styles/laper/recipes/*.css   one file per owner: button, field, popup, overlay, data, layout
registry/ui/laper/*                   the primitives, built from recipes and role tokens only
registry/ui/laper/magpie-lock.ts      the SHA-256 of every file the style installs, written by the build
```

An app installs them with the shadcn CLI as `src/styles/laper/**` and
`src/components/ui/laper/*`, byte for byte, with the lock beside the primitives, and its
stylesheet imports Tailwind, then `styles/contract/roles.css`, then `styles/laper/index.css`.
What those sheets set holds under `<html data-style="laper">` only: every value is set on
`:root[data-style='laper']`, and every base rule applies on that root and inside it, so an app
can import another style's sheets beside laper's and switch between them by the attribute.
Above them the app keeps its own: components built from primitives only, and pages built from
those.

The style is its own, not neutral: Laper's green, its typefaces and its motion are what `laper`
is. An app that wants another brand sets the role token in its own stylesheet, after the
import, and leaves the installed files as they are.

Rules:

- **Tokens.** One meaning per token. Components read role tokens only, never `--ref-*`. A
  token's name is declared to Tailwind in an `@theme inline reference` block (`--color-tray:
  var(--color-tray);`), with each sub-token of a type step (`--text-figure--letter-spacing`);
  the contract's role names are declared in contract/roles.css and never again. Its value is
  set in `@layer theme { :root[data-style='laper'] { … } }` in the same file, and a keyframe an
  animation token names stands at the top level beside it. A token only one recipe needs is
  declared and set in that recipe's file, unless it is drawn from `--ref-*`, which only
  tokens.css reads. A new value notes its Laper source (variable name, JS key, or the element
  it was measured on).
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

- A **choice** (select, switch, segmented control, combobox) saves on change. No button,
  no success toast. A failure shows a danger toast, and the control returns to its saved value.
- **Typed values** (text, numbers) are drafts until one Save, in a footer under the form:
  `px-6 py-4 border-t`, a primary `md` button on the left. On a page (PageForm, which draws it)
  the footer rests at the foot of the panel when the form is short and stays pinned there
  while a long one scrolls, as Laper's settings footer.
- Save is disabled until the form has changed **and** every required field is filled. While
  saving, it shows a spinner before its word, as any loading button does.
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
  it. The one other is a combobox's card, Laper's selector card, whose search is a bare line at
  its head with no glass, as Laper's is (D50).
- What a search found last stays, faded, until the next results come (D33); while the first
  are on their way, skeleton rows stand where they will be. What the search matched is marked
  in each result.
- A search of the server asks once typing has rested for 200ms (the contract's `TYPING_MS`),
  and a request typed past is aborted (the contract's `useTypedSearch`). Emptying the field
  ends the search at once and asks for nothing, so an earlier search's results never show
  under a new one.
- Emptying a combobox's search only starts a new search: the choice, saved on change,
  changes on a pick, on Clear, or on Backspace or Delete over its trigger.
- A choice in a page's header is a pill naming it, opening a card with the search at its head
  (a combobox's `pill`, a TreeSelect), or holding a few fields (a Popover). It applies as
  it changes.
- The command palette opens what is found rather than choosing it: each result is a link, so
  Cmd or Ctrl with a press, or with Enter, opens it in a new tab.

### Dialogs

- Fields that are drafts are a `DialogForm`: the dialog's body, and its footer
  (`DialogFormFooter`) holding the one Save. Nothing else saves the drafts. An action on what
  the dialog edits that is not a save of them (a delete, a revoke, dropping a value set here
  for the default) is an irreversible action, below, never a second button beside the fields.
- A dialog holding a `DialogForm` refuses a press on the backdrop, so its drafts are not lost
  (D11); Escape and the close button still close it. The form asks for this itself, as
  `disablePointerDismissal` would: no dialog is told it by hand.
- A dialog whose controls take effect as they change, or that only shows things, has no
  footer, and a press on the backdrop closes it, as Laper's do. The contract's `DialogFooter`,
  the caller's own buttons, is for where such a dialog needs one (a Done, a way on to what it
  shows): it is no form's footer, and the backdrop still closes the dialog.
- An irreversible action is a filled red danger button in its own row of a section of such
  actions. Pressing it opens a confirm dialog (Cancel and the danger action on the right,
  Cancel focused). Only those two buttons are in it; Escape answers it as Cancel unless it is
  busy (D54), and a press on the scrim does nothing, as Laper's.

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
- A **table of more than 10 rows shows a page of them**, paged by its owner (`usePagedRows`,
  D55): Laper's Pagination at its foot, under a line. The rows shown out of how many on the
  left, beside them after a short rule the rows to a page (10, 25, 50, 100; Laper's invoices
  fix it at 10 and leave the choice out), and at the far right the joined controls: first,
  previous, the page's number to type over, next, last. Where the card is narrower than the
  row, the controls go under the count (D28).
  A table whose rows change in number opens on its first page again, and a list of one page
  shows only its count.
- A **list read a page at a time** keeps its page in the URL (PaginationLinks, as a Table's
  `foot`): each step is a link, a list of one page has no foot, and the page size is fixed.
- A **log read from its newest end** (each page what came before the last entry shown) grows
  downwards instead: a button under its last entry brings the next older ones, kept with those
  shown. A new entry would move every page's numbers along, so it has none to link to.
- The **phone menu** is the sidebar on a narrow window: the same search, places and foot rows,
  and at its end the account (avatar and name), which opens the same account menu (D75, D77).

## Deviation register

Each entry names what Laper does, what we do instead, and why. Every entry has the owner's
approval; a new one waits for it before the code that needs it lands. D16 and D22 settle how an
app draws its charts: the style itself draws none.

| # | Where | Laper | Ours | Why |
|---|---|---|---|---|
| D1 | Settings row label | Top-aligned beside a 36px field, so it rides high | Centred on the field's middle, hint under it | Laper's looks misaligned |
| D2 | Secondary text `ink-2` | #6b7370 (4.29:1 on the canvas) | #676f6c | 4.5:1 contrast on every surface |
| D3 | Focus ring | Browser blue on most controls, brand ring on a few | Brand ring (2px, brand 40%) on every control | Laper is inconsistent, and the blue clashes |
| D4 | Reduced motion | Ignored (framer `reducedMotion: "never"`) | Honoured everywhere | Accessibility |
| D5 | Error colour | `text-error` points at an undefined `--error`, so error text renders black | `ink-danger`, plus a red invalid state on fields | Laper bug |
| D6 | Keyboard | Escape on a select closes the whole dialog; menus don't return focus; segments ignore arrow keys | Escape closes only the popup; focus returns to the trigger; arrow keys work | Laper bugs |
| D7 | Phones | Settings modal fixed at 900px; the menu drawer covers its own close control | Dialogs fit the screen; the menu has its own bar with a close button | Laper is unusable there |
| D8 | Unavailable button under the pointer | A disabled or loading button, and the round close button, still light up under the pointer | Still while disabled or loading | A control that takes no press does not answer the pointer |
| D9 | Chart readout | Built, but its opacity never leaves 0, so it never shows | Shown, as Laper's code intends | Laper bug |
| D10 | Smallest text | 10px hints and errors in dialogs, the command palette's group names, and the line under the name in the phone menu's account row | 12px | Legibility |
| D11 | Backdrop press | Closes every dialog, even with unsaved drafts | Closes every dialog but one holding a `DialogForm` | Drafts are not lost |
| D12 | Disabled button | No fade; not-allowed cursor; shakes on click | Laper's cursor and shake, plus a 60% fade | A disabled button should read as disabled |
| D13 | Default theme | Light | Follows the system | Owner's choice |
| D14 | Collapsed sidebar | Forgotten on reload | Remembered (localStorage) | Same as our other remembered UI state |
| D15 | Selection in dark | Deep green at 15%, nearly invisible on the dark page | Bright green at 15% in the dark scheme | Visibility |
| D16 | Multi-series chart | Dithered area, never shown with several series | Dithered areas stacked (Laper's `stackType: "stacked"`) | Laper has no multi-series precedent |
| D17 | Rank keycaps | Gold, silver and bronze, then a pale grey (#b8bcc2) whose number reads at 1.9:1 | Keycap form; the active one in the brand, the rest in that grey, their number in the secondary ink on a light page | Order means "active", not a podium; a rank's number is read |
| D18 | Current sub-page | Settings modal: invisible tint | Laper's project-settings style (brand 10% fill, brand text) | The current page must be visible |
| D19 | Table | The billing table (names inside a card) and the cast table (on the page) disagree | The cast table: on the page with no card, head 32px in 13px medium grey, rows 64px under lines at half strength, cells 12px in; in a Section's table card where the page asks | The table Laper's users work in every day |
| D20 | Usage meter | (no precedent: what is metered is the app's own) | Fills with what is used, as Laper's usage meters do; amber near the limit and red at it where the app asks (`usageTone`) | Copy Laper's meaning; a meter of anything else is in a tone only when given one |
| D21 | Toast title | Names the kind ("Success" / "Error"), what happened in the line under it | Names what happened ("Copied"), the detail under it | The title alone tells the outcome |
| D22 | Stacked chart hover | (no precedent: Laper's single-series chart glows the hovered line) | No glow on stacked areas | A glow on one band of a stack reads as a different total |
| D23 | Form Save | Always pressable | Disabled (faded, D12) until the form has changed and every required field is filled | Saving nothing is never offered |
| D24 | Card | Opens its script; fans its sheets and grows under the pointer | A Card whose title is a CardLink moves as Laper's does; one that opens nothing stays still, the same sheets, no hover | A card that opens nothing must not move as if it did |
| D25 | Side-panel entry | Rank and avatar, name over a quiet line, 12px in | Name with the quiet line at the end of its row, in the panel's gutter | No rank or avatar to hold the inset; a side entry must stay shorter than the main panel's papers |
| D26 | Card size | 180px wide, a dashed binding strip down the left edge | 240px wide, still at least A4 tall, no binding | A paper holding a name and its meters needs the width: the name on one line, bars long enough to read |
| D27 | Page width | Content runs the panel's full width, cards from the start | Header and content one column at most 1024px (`--container-page`), centred in a wider panel | Charts, heatmaps and figure rows lose their shape stretched across a wide screen |
| D28 | Pagination on a narrow card | The row never wraps: it shares the table's least width (620px) and scrolls sideways with it, so on a phone the controls are off screen | The controls go under the count, and the row stays outside what scrolls | The way to the next page must be in view without scrolling for it |
| D29 | Colour picker's layout | 37 colours on a honeycomb, three rings round the middle one | One in the middle and the rest in one ring, neighbours Laper's distance apart; with six round the middle it is Laper's first ring | A palette as large as a chart can tell apart at one lightness, nine, fills no honeycomb: on its lattice the lens is lopsided |
| D30 | Caret in a moving field | Measured as focus arrives, then only at each turn of the blink (500ms), so in a field an animation carries the bar stays where the field was for up to half a second | Drawn every frame while a CSS transition or animation of what holds the field runs | The bar is seen off the text it marks, in every popup that opens with its search in it |
| D31 | Shortcut keys | The command palette's field names Cmd on every platform | Cmd on a Mac, Ctrl elsewhere | The key named is the key to press |
| D32 | Command palette's place | Centred in the window, so the field typed into moves as the list under it grows and shrinks | Hangs from 12% of the window's height; fills a phone's screen, without the foot naming keys | The field stays put while one types; a phone has no keys to name |
| D33 | Results while searching | What was found last, unmarked, until the new results replace it | Faded to 60% until then | What is shown is seen to be on its way out |
| D34 | Timeline ruler | The arrangement ruler only measures; nothing is chosen from it | The same ruler, chosen from by pointer or arrow keys (a slider to assistive technology), the step chosen shaded in the data's green from its names down, its foot barred | One control, not a slider over a ruler naming the same steps twice |
| D35 | What could not be read | Its data cards centre the reason in the error colour, the way to reload under it | That it could not be read, in grey where the content would start, the way to read it again at the line's end, which turns while it reads (Laper's card drops back to its loading skeleton); the reason not shown | Red is for what is destructive or wrong; the reason is nothing the viewer can act on |
| D36 | Warning amber | One amber on both pages, 2.1:1 against the light one | A step deeper on a light page, 3.2:1 | A status dot may stand alone, with no words beside it, and must still be seen |
| D37 | Textarea height | The project description field is always 3 lines | 3 lines unless `rows` is given | The contract's `rows` is how many lines it is drawn |
| D38 | Password show/hide | Passed over by Tab, with no name and no state; works while the field is disabled; a press takes the focus | A toggle reached after the field, named, pressed while the password shows, off however the field is disabled; a press leaves the focus in the field | A keyboard cannot use Laper's |
| D39 | Empty | `EmptyState` is a status region, with Laper's own animated drawing (256×192) and a small size | No role; the caller's icon at 32px in the drawing's place; the one size; actions wrap | The contract's Empty is part of the page and takes an icon; the drawing is Laper's artwork. A card's empty line is `SectionEmpty` |
| D40 | Progress | One bar in two heights, a rainbow tone, moving under reduced motion | `md` 8px and `sm` 6px, neutral only, at its value at once under reduced motion (D4) | The contract's sizes; the rainbow is decoration for Laper's own places |
| D41 | Alert | One notice, the editor's sync banner: one sentence and a cloud mark; a chat's warning and info capsules; nothing for success or neutral | The banner's layout for every tone: the title its one line, an optional grey second line, actions at its end; danger in the banner's red, warning and info in the capsules' colours, success and neutral in the neutral capsule's; an alert triangle for danger | The contract's Alert has five tones and a second line; the cloud names a sync, a danger notice is any failure |
| D42 | Tabs | A row of views is its segmented control | The segmented control's drawing; a disabled tab drawn as a disabled segment; the track scrolls sideways where the tabs do not fit | The contract's Tabs can disable a tab and outgrow its row |
| D43 | Sheet | The edit panel a project's Characters page opens: from the right only, 540px (at most 90vw), 56px from the top and 24px from the bottom and side, its veil and card fading in under the layer's own fade | The same panel, veil, margins, motion, card, header and footer, from either side, swiped away, 48px narrower than a phone's screen, with Base UI's focus and dismissal | The contract's Sheet takes a side and is swiped away |
| D44 | Copy button | An icon-only 32px button: the share button's link mark, nothing shown once copied; a reply's copy mark turning to a check for 1.4s | The reply's copy mark turning to a green check for 2s (`COPIED_MS`), named and tipped by what it copies | One copy button everywhere; a screen reader hears which value a press copies |
| D45 | Password field | The sign-in page's: 44px, corners 24px, medium weight | The settings Input's shape (36px, corners 12px, regular), the sign-in page's eye at its end | It sits in forms, beside Inputs |
| D46 | Checkbox | Option cards with the radio's round mark | The same cards; a square box with a tick, a dash while mixed, and no glow on a mixed card | A box must be told from a radio |
| D47 | Autocomplete | Suggestions only under a chat's "@", with a heading, file icons and a fixed 288px width | Laper's Input with that list's card, rows and empty line, as wide as the field | The contract's Autocomplete is a field; its options carry no icon or heading |
| D48 | Dialog and Sheet title | Runs the card's full width, under the close button | Keeps 64px clear of the close button | A long title would run under the button |
| D49 | Avatar initials | The first two letters of a one-word name ("RI") | The contract's `initialsOf` ("R") | The contract settles initials |
| D50 | Combobox | The selector card a script's chip opens: its search a bare line at its head, Tab and Enter named under it, the whole card scrolling past 240px, no clear | A field or pill trigger opens the same card, its search the same bare line, no glass (not a SearchField); Enter alone named; capped at 240px with only the list scrolling; a clear cross, and Backspace or Delete on the trigger, when `clearable` | A form has no next chip to Tab to; the search stays in view; the contract's `clearable` |
| D51 | Confirm focus | Cancel for a destructive question, the action for any other | Cancel, always | Enter on a question just opened changes nothing |
| D52 | Number field | Writes a number without its thousands set apart | As the page's language writes it (1,234), unless `format` says otherwise | The contract settles how a number is written |
| D53 | Copy field | The pill is named for the copy; its value is not read | The same pill, named for the copy and described by its value | A screen reader hears what a press copies |
| D54 | Confirm and Escape | Escape leaves it open: only Cancel or the action answers it | Escape answers it as Cancel, unless it is busy | Escape is how an alert dialog is answered from the keyboard |
| D55 | Table paging | The invoices table pages itself at 10 rows | The Table shows every row it is given; its owner pages it through `foot` (`usePagedRows`) | One Table under every style; how a list is paged is the owner's |
| D56 | Drawer | None: no panel rises from the bottom | The edit panel's veil, card, header, close button, body, footer and motion, set on the bottom edge: the full screen on a phone, 540px centred on a wider one, as tall as what it holds up to 3.5rem from the top, top corners 24px, rising its own height and swiped down | The contract's Drawer, built from the panel laper's Sheet copies |
| D57 | Tag tones | The keycap has one tone | Neutral is the keycap; info, success, warning and danger edge it in their colour, as a rank keycap is edged, the words staying grey | The contract's tone must show on the tag, and grey words keep 4.5:1 |
| D58 | Segment focus | The browser's ring, outside the segment | The brand ring (D3), 2px inside the segment | A track that scrolls would clip a ring drawn outside it |
| D59 | Table head | Stays at the top of the page as the page scrolls | Scrolls with the rows | A table wider than its place scrolls sideways inside its own frame, where a head cannot hold to the page; a long list is paged (D55) |
| D60 | Ghost button loading | The band sweeps the whole box | The band stays inside the button | A button with no fill would show a band where it has no edge |
| D61 | Scroll fade | 100–120px, on full-height editor pages only | 24px at an end with more past it | A fade any scroll area can carry; Laper's would wash out half a short list |
| D62 | Figure columns | Left, in proportional figures | Right, in tabular figures | The contract's `numeric` column lines figures up |
| D63 | Copy field mark | Squeezed below 14px by a long value | Keeps 14px | The mark stays legible |
| D64 | Autocomplete highlight | The first suggestion lit as the list opens, so Enter takes it | None lit until the arrow keys move | The contract's Autocomplete holds what is typed: Enter keeps it unless a suggestion was chosen |
| D65 | Sidebar foot | Promotion cards (getting started, earning credits); settings and signing out in the account card's menu | The rows an app keeps apart from its pages (`foot`) drawn as the pages are | What leads to a page looks like what leads to a page |
| D66 | Palette while searching | Its skeleton rows have no width, so nothing shows | The rows shown at 35–70% | Laper's layout bug: shown as its code intends, as D9 |
| D67 | List search | None: Laper's only searches are the docs palette and the selector cards | `SearchInput`, the Input's well holding the palette's search row | A list an app filters needs a search of its own |
| D68 | Save failure | Nothing in the footer when a save fails | Why, in red beside Save | The failure is said where the press was made |
| D69 | What one card or entry cannot show | None | A grey line saying so and a small way to put it right, in a Card or a PaneItem | An app must say why a reading is missing, and where to fix it |
| D70 | Readout's place | Always above, at least 44px under the plot's top, covering a high point | Under the mark where there is no room above it | The mark stays in view |
| D71 | Readout total | None | The rows summed under a line, where asked | A stacked chart is read by its sum |
| D72 | Legend | None: Laper's charts have no legend | A row lit as Laper's rows are under the pointer, held while pressed, 8px corners | A chart of several series names them |
| D73 | Swatch | 8px only | Also 10px beside a title, in a drawing's shades, and hatched | A map's legend shows how deep each shade is |
| D74 | Colour on the lens under the keys | A brand ring, nearly unseen on the black colour | The colour grows as under the pointer, ringed (D3) | The keyboard's place must be seen |
| D75 | Phone account row | A 44px sign-out button at its end | The whole row opens the account's menu, the account card's chevron in that slot | One list of places for every width: the account and its menu are the same on a phone |
| D76 | Skip link | None | A small secondary button over the logo's corner, ringed (D3), shown only while it has the focus, moving the focus to the page | A keyboard reaches the page past the navigation |
| D77 | Phone menu search | None | The app's search above the places | The same list on every width |
| D78 | Icon button disabled | Disabled natively: out of the Tab order, no tooltip | Said to be unavailable: focusable, its tooltip shows, a press does nothing | The contract's Button |
| D79 | Icon button loading | None | Laper's Spinner at the icon's size in its place, as Laper's Button shows work | The contract's IconButton shows work under way |
| D80 | Save with a field wrong | Laper never checks a field on Save | Save focuses the first field found wrong and says what is wrong under it, saving nothing | The contract's PageForm, a Base UI form; Laper has no required fields |
| D81 | A table row that opens a page | Not seen: such rows are on project pages, which are not opened | The Table's row lit as under the pointer, the link's hit area over the whole row | The contract's RowLink in a TableRow |
| D82 | Card focus | The button's browser outline | The ring (D3), drawn just inside the card's edge | The card's sheet clips anything outside it |
| D83 | The open entry in a side panel | None | Tinted as the sub-page in view is (D18) | The entry open must be visible |
| D84 | Dashed separator with no words | Drawn solid: the variant sets only the border's style, over a background line | Drawn in dashes | It does what `dashed` asks; Laper's is a quirk |
| D85 | Colour lens | Buttons: Tab moves between them, a press chooses and closes | Radios: the arrow keys choose and keep the lens open; a press, Space or Enter closes it | The contract's ColorPicker is a radio group |
| D86 | Tree select's levels | None: Laper's selector lists one flat level | The path to the level under the key hint (each step a button, the current one in ink), and a row holding options ending in Laper's chevron | Picking among options nested in each other, built from the selector's hint row and rows |
| D87 | Tree select's results | The selector's rows: a label over a grey line | The same rows, the grey line holding the result's path | Results from every level need their place |
| D88 | Tree select while loading | None: the selector lists what is in memory | The Combobox's search skeletons in the list's place | The options are read from a server |
| D89 | A figure's change | None: Laper sets no change beside a figure | Laper's Status under the name, the hint after it in grey | The contract's Statistic says how a figure moved, by more than its colour |
| D90 | Legend entries | None (only a row's hover, D72) | The apps' entry: a swatch, a name, a figure and a word; in a row over a chart as a share's legend | Laper has no legend |
| D91 | A destructive row in a right-click menu | In ink: its danger class has no rule in Laper's sheet | In the danger ink, as the action menu's | A destructive action reads as one, as `variant="danger"` says |
| D92 | Toggle width | 66px, fixed | At least 66px | A longer word fits |
| D93 | The mark under a toggle that is on | Slides on a layout spring | Slides on a CSS `linear()` drawn from that spring (`--ease-layout`) | CSS has no spring; the curve is the spring's own |
| D94 | Pagination by links on a single page | No foot | The count, as Pagination's single page | One rule for both paginations |
| D95 | Calendar cells | Collapsed: the cell size its classes name is dropped by its Tailwind | 32px, the size the classes name | The calendar as it was drawn to be |
| D96 | A date field's error | None: Laper's field has no error | The Field's error, as every other control's | A form says what is wrong |
| D97 | A date's Clear | Shown once a day is chosen | Shown where `clearable` | A required date is not cleared |
| D98 | Month steps | Always pressable | Disabled where the whole month is out of bounds | Nothing there can be chosen |

## Verifying parity

Measurements and audit reports live outside the repo, in `~/.config/magpie/laper/` (see its
README). `work/parity/lib.mjs` drives Laper and an app with real input over CDP and samples
computed styles frame by frame. After a change, re-run the probes for the components it
touched, and compare against the reports in `ui/parity/`.
