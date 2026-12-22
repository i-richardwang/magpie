# The laper style

Magpie's `laper` style is a copy of Laper's (laper.ai) logged-in app as it looked before its
redesign of late 2026; the Laper of today is the `laper2` style (`docs/laper2.md`). This
document is the standard every change to it follows, and every app drawn by it. What it shares
with every other style, and what belongs in Magpie at all, is in `docs/contract.md`.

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
registry/styles/laper/tokens.css      laper's token names; their values: reference values (--ref-*, Laper's) → role tokens, durations, the marks of focus, layers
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
  token in one of Tailwind's namespaces (a colour, a type step, a radius, a shadow, a curve, an
  animation) has its name declared to Tailwind in an `@theme inline reference` block
  (`--color-tray: var(--color-tray);`), with each sub-token of a type step
  (`--text-figure--letter-spacing`); the contract's role names are declared in
  contract/roles.css and never again. Durations, the sizes of the marks of focus (the ring's
  `--ring-width`, `--ring-offset` and `--ring-reach`, a field's `--glow-reach`) and layers have
  no namespace and are plain variables. A token's value is set in
  `@layer theme { :root[data-style='laper'] { … } }` in the same file, and a keyframe an
  animation token names stands at the top level beside it. A token only one recipe needs is
  declared and set in that recipe's file, unless it is drawn from `--ref-*`, which only
  tokens.css reads. A new value notes its Laper source (variable name, JS key, or the element
  it was measured on).
- **No loose styling outside the primitives.** An app's components and pages carry no hover or
  transition classes, no arbitrary values (`w-[...]`), no opacity modifiers (`/60`), no `z-`
  numbers, and no raw `<button>`, `<input>`, `<select>` or `<textarea>`.
- **Layers.** z-index goes through `z-(--layer-*)`.
- **Durations.** Every time a transition or an animation takes, or waits between items, is a
  token (`--duration-*`), written `duration-(--duration-fast)` in a class.
- **Breakpoints.** Viewport breakpoints are for the frame (shell, page, dialog chrome). Inside
  a card or a dialog's body, use container queries (`@md`, `@lg` …): a Section's card and a
  DialogBody are containers.
- **A primitive's own size gives way to the caller's.** A primitive writes its own width and
  height, and their bounds, with the `own:` variant (`base.css`), which sets them in a layer
  under the utilities, so a size an app passes in `className` wins whatever order the sheet is
  written in. A recipe writes its own size so too (`@apply own:…` in its `@utility`): a
  `skeleton-text`'s height and width give way to the ones its owner sets. `bun run geometry`
  names a size that does not (`scripts/yields.ts`).
- **A field's placeholder is drawn by the field** (`FieldPlaceholder`, in `input.tsx`; a
  NumberField's too, centred as its figures are), cut with an ellipsis wherever the caret is. It
  stands on the line the browser holds a field's own placeholder to, `normal` whatever line the
  field sets, so it lands where the browser's would. The room kept beside it is only what can
  stand there at once.
- **A row's ring follows its own tile.** A pane entry's tile is 4px in from the panel, with
  8px corners, the open entry's fill on it; a list's or a table's row is square but where it
  meets its card's corner, which it takes. A pane entry's quiet line stands on a line of 1
  while it is cut, and on the caption's line where, with nothing to hover, it wraps whole.
- **What is typed on one line is cut with an ellipsis while the field is left**
  (`text-ellipsis`: a NumberField's figures and Pagination's page number too), and scrolls
  under the caret while the field has the focus.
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

- A search is drawn one way wherever it is (SearchField): the field and at its end what the
  search is doing, a spinner while it searches, or the button that empties it; in the command
  palette the magnifying glass before the field, on a page none, as Laper's own search field.
  The one other is a combobox's card, Laper's selector card, whose search is a bare line at its
  head with no glass, as Laper's is (D50).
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
  card stacks them. The label stands on the field's middle, the hint under it (D1). An inline
  control of its own size (a switch, a button) stays beside its name at every width; one given
  a width stands beside it while both fit with the control's words whole, and otherwise under
  the name, from the row's start (D125).
- A **page header** keeps its title and actions on one row while the title keeps 10rem beside
  the actions (all of it, where shorter), the title wrapping in what they leave, with its state
  under it where the two do not fit; only past that do the actions wrap onto lines of their own
  under it, at the end. Nothing in it scrolls sideways.
- **Sub-page links** are drawn as Laper's settings tabs: the one under the pointer takes the
  accent at 3%, the one in view 8% with its words semibold in ink.
- **The page's gutter and the room at its foot** are a Page's and a SplitPage's main panel's;
  nothing inside them (a CardGrid, a Section, a RowList) keeps its own. A SplitPage's side panel
  stands at the page's gutter where it is under the main panel, and 12px in beside it (D132).
- **Cut words are clipped, never scrolled**, with a ring's reach of room round a line cut short,
  and none under words cut after their last line, so nothing of the next shows.
- **A skeleton is laid out as what it stands for**: a row's placeholders as tall as the row it
  holds the place of, at every width, and a line of text's never wider than its line. An Empty
  takes at least its content's height.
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
  `foot`): each step is a link, a list of one page shows only its count (D94), and the page
  size is fixed.
- A **log read from its newest end** (each page what came before the last entry shown) grows
  downwards instead: a button under its last entry brings the next older ones, kept with those
  shown. A new entry would move every page's numbers along, so it has none to link to.
- The **phone menu** is the sidebar on a narrow window: the same search, places and foot rows,
  and at its end the account (avatar and name), which opens the same account menu (D75, D77).
- **Views that take one place by turns** (Alternates, laper's own), all of them given at once:
  the place is always as tall as the tallest, so changing which is shown moves nothing below
  it, and those not shown keep their room, out of sight and out of reach. Where what a part
  shows is replaced rather than known in advance (a Section's content, by its `view`; a Table's
  rows, by its page), it is held as tall as it was only until the room it keeps is out of view.

## Deviation register

Each entry names what Laper does, what we do instead, and why. Every entry has the owner's
approval; a new one waits for it before the code that needs it lands. D16 and D22 settle how an
app draws its charts: the style itself draws none.

An entry's number is fixed, as the parity reports cite it; a removed entry's number is not used
again, so the numbers skip.

| # | Where | Laper | Ours | Why |
|---|---|---|---|---|
| D1 | Settings row label | Top-aligned beside a 36px field, so it rides high | Centred on the field's middle, hint under it | Laper's looks misaligned |
| D3 | Focus ring | Browser blue on most controls, brand ring on a few | Brand ring (2px, brand 40%) on every control | Laper is inconsistent, and the blue clashes |
| D4 | Reduced motion | Ignored (framer `reducedMotion: "never"`) | Honoured everywhere | Accessibility |
| D5 | Error colour | `text-error` points at an undefined `--error`, so error text renders black | `ink-danger`, plus a red invalid state on fields | Laper bug |
| D6 | Keyboard | Escape on a select closes the whole dialog; menus don't return focus; segments ignore arrow keys | Escape closes only the popup; focus returns to the trigger; arrow keys work | Laper bugs |
| D7 | Phones | Settings modal fixed at 900px; the menu drawer covers its own close control | Dialogs fit the screen; the menu has its own bar with a close button | Laper is unusable there |
| D8 | Unavailable button under the pointer | A disabled or loading button, and the round close button, still light up under the pointer | Still while disabled or loading | A control that takes no press does not answer the pointer |
| D9 | Chart readout | Built, but its opacity never leaves 0, so it never shows | Shown, as Laper's code intends | Laper bug |
| D10 | Smallest text | 10px hints and errors in dialogs, the command palette's group names, the line under the name in the phone menu's account row, the chat's @ list heading, and the display settings' labels and select | 12px | Legibility |
| D11 | Backdrop press | Closes every dialog, even with unsaved drafts | Closes every dialog but one holding a `DialogForm` | Drafts are not lost |
| D12 | Disabled button | No fade; not-allowed cursor; shakes on click | Laper's cursor and shake, plus a 60% fade | A disabled button should read as disabled |
| D13 | Default theme | Light | Follows the system | Owner's choice |
| D14 | Collapsed sidebar | Forgotten on reload | Remembered (localStorage) | Same as our other remembered UI state |
| D15 | Selection in dark | Deep green at 15%, nearly invisible on the dark page | Bright green at 15% in the dark scheme | Visibility |
| D16 | Multi-series chart | Dithered area, never shown with several series | Dithered areas stacked (Laper's `stackType: "stacked"`) | Laper has no multi-series precedent |
| D19 | Table | The billing table (names inside a card) and the cast table (on the page) disagree | The cast table: on the page with no card, head 32px in 13px medium grey, rows 64px under lines at half strength, cells 12px in; in a Section's table card where the page asks | The table Laper's users work in every day |
| D20 | Usage meter | (no precedent: what is metered is the app's own) | Fills with what is used, as Laper's usage meters do; amber near the limit and red at it where the app asks (`usageTone`) | Copy Laper's meaning; a meter of anything else is in a tone only when given one |
| D21 | Toast title | Names the kind ("Success" / "Error"), what happened in the line under it | Names what happened ("Copied"), the detail under it | The title alone tells the outcome |
| D22 | Stacked chart hover | (no precedent: Laper's single-series chart glows the hovered line) | No glow on stacked areas | A glow on one band of a stack reads as a different total |
| D23 | Form Save | Always pressable | Disabled (faded, D12) until the form has changed and every required field is filled | Saving nothing is never offered |
| D24 | Card | Opens its script; fans its sheets and grows under the pointer | A Card whose title is a CardLink moves as Laper's does; one that opens nothing stays still, the same sheets, no hover | A card that opens nothing must not move as if it did |
| D27 | Page width | Content runs the panel's full width, cards from the start | Header and content one column at most 1024px (`--container-page`), centred in a wider panel | Charts, heatmaps and figure rows lose their shape stretched across a wide screen |
| D28 | Pagination on a narrow card | The row never wraps: it shares the table's least width (620px) and scrolls sideways with it, so on a phone the controls are off screen | The controls go under the count, the steps at the row's end still, and the row stays outside what scrolls | The way to the next page must be in view without scrolling for it |
| D30 | Caret in a moving field | Measured as focus arrives, then only at each turn of the blink (500ms), so in a field an animation carries the bar stays where the field was for up to half a second | Drawn every frame while a CSS transition or animation of what holds the field runs | The bar is seen off the text it marks, in every popup that opens with its search in it |
| D31 | Shortcut keys | The command palette's field names Cmd on every platform | Cmd on a Mac, Ctrl elsewhere | The key named is the key to press |
| D32 | Command palette on a phone | Centred, 2rem narrower than the screen, its foot naming keys | Fills the screen, without the foot naming keys | A phone has no keys to name |
| D33 | Results while searching | What was found last, unmarked, until the new results replace it | Faded to 60% until then | What is shown is seen to be on its way out |
| D34 | Timeline ruler | The arrangement ruler only measures; nothing is chosen from it | The same ruler, chosen from by pointer or arrow keys (a slider to assistive technology), the step chosen shaded in the data's green from its names down, its foot barred | One control, not a slider over a ruler naming the same steps twice |
| D35 | What could not be read | Its data cards centre the reason in the error colour, the way to reload under it | That it could not be read, in grey where the content would start, the way to read it again at the line's end, which turns while it reads (Laper's card drops back to its loading skeleton); the reason not shown | Red is for what is destructive or wrong; the reason is nothing the viewer can act on |
| D38 | Password show/hide | Passed over by Tab, with no name and no state; works while the field is disabled; a press takes the focus | A toggle reached after the field, named, pressed while the password shows, off however the field is disabled; a press leaves the focus in the field | A keyboard cannot use Laper's |
| D39 | Empty | `EmptyState` is a status region, in two sizes, its drawing chosen for the place (the trash's bin, the empty trays by default) | No role; the one size; the empty trays whatever is missing; actions wrap. Where a SplitPage's panels stack, a panel's blank room is dropped so its line stays in view | The contract's Empty is part of the page and names no place to draw for. A card's empty line is `SectionEmpty` |
| D40 | Progress | The gallery's Progress: three heights (4, 6 and 8px), six fills (its primary unless given), a percentage beside it on request, easing under reduced motion | `md` its 6px and `sm` its 4px, the primary fill only, no percentage, at its value at once under reduced motion (D4) | The contract's two sizes; the count beside a bar is the caller's, and a reading in a tone is a Meter |
| D41 | Alert | One notice, the editor's sync banner: one sentence and a cloud mark; a chat's warning and info capsules, their words and their one button in the tone; a quiet capsule for a step; nothing for success | Danger in the banner, as wide as what it says up to its 672px: its red, its words in ink, actions after them. Warning, info and success in the capsule, as wide as what it says, in their colours with their words in the tone's ink; neutral in the quiet capsule with its grey mark. Either sets the title and, where there is one, the description on the line under it in the same ink, as one text over two lines. An alert triangle for danger; the last action filled in the tone, any before it as the capsule's underlined link | The contract's Alert has five tones, a description and any number of actions; the cloud names a sync, a danger notice is any failure |
| D42 | Tabs | A row of views is its segmented control | The segmented control's drawing; a disabled tab drawn as a disabled segment; the track scrolls sideways where the tabs do not fit | The contract's Tabs can disable a tab and outgrow its row |
| D43 | Sheet | The edit panel a project's Characters page opens: from the right only, 540px (at most 90vw), 56px from the top and 24px from the bottom and side, its veil and card fading in under the layer's own fade | The same panel, veil, margins, motion, card, header and footer, from either side, swiped away, 48px narrower than a phone's screen, with Base UI's focus and dismissal | The contract's Sheet takes a side and is swiped away |
| D44 | Copy button | An icon-only 32px button: the share button's link mark, nothing shown once copied; a reply's copy mark turning to a check for 1.4s | The reply's copy mark turning to a green check for 2s (`COPIED_MS`), named and tipped by what it copies | One copy button everywhere; a screen reader hears which value a press copies |
| D46 | Checkbox | Option cards with the radio's round mark, never mixed | The same cards and mark; a short white dash on the brand while mixed, with no glow on a mixed card | The contract's Checkbox can be mixed |
| D47 | Autocomplete | Suggestions only under a chat's "@", always under its "Knowledge files" heading | Laper's Input with that list's card (288px, from the field's start), its heading where the owner gives one, its rows (an option's icon and its line under it, where given) and its empty line | The contract's Autocomplete is a field, and what heads its list is the owner's to say |
| D48 | Dialog and Sheet title | Runs the card's full width, under the close button | Keeps 64px clear of the close button | A long title would run under the button |
| D50 | Combobox | The selector card a script's chip opens: its search a bare line at its head, Tab and Enter named under it, the whole card scrolling past 240px, no clear | A field or pill trigger opens the same card, its search the same bare line, no glass (not a SearchField); Enter alone named; capped at 240px with only the list scrolling; a clear cross, and Backspace or Delete on the trigger, when `clearable` | A form has no next chip to Tab to; the search stays in view; the contract's `clearable` |
| D51 | Confirm focus | Cancel for a destructive question, the action for any other | Cancel, always | Enter on a question just opened changes nothing |
| D52 | Number field | Writes a number without its thousands set apart | As the page's language writes it (1,234), unless `format` says otherwise | The contract settles how a number is written |
| D53 | Copy field | The pill is named for the copy; its value is not read | The same pill, named for the copy and described by its value | A screen reader hears what a press copies |
| D54 | Confirm and Escape | Escape leaves it open: only Cancel or the action answers it | Escape answers it as Cancel, unless it is busy | Escape is how an alert dialog is answered from the keyboard |
| D55 | Table paging | The invoices table pages itself at 10 rows | The Table shows every row it is given; its owner pages it through `foot` (`usePagedRows`) | One Table under every style; how a list is paged is the owner's |
| D56 | Drawer | None: no panel rises from the bottom | The edit panel's veil, card, header, close button, body, footer and motion, floating over the bottom edge as the panel floats by its side: 24px clear of the bottom and the sides, 24px corners all round, 768px wide at most in the middle, as tall as what it holds up to 3.5rem from the top, rising from below the screen and swiped down | The contract's Drawer, built from the panel laper's Sheet copies |
| D57 | Tag tones | Its Tag colours default, primary, success, warning and danger: danger's words at black (D5) | News washed in the info blue as warning is in amber, its words in the blue; danger's words in the danger ink | The contract's tones include news |
| D58 | Segment focus | The browser's ring, outside the segment | The brand ring (D3), 2px inside the segment | A track that scrolls would clip a ring drawn outside it |
| D59 | Table head | Stays at the top of the page as the page scrolls | Scrolls with the rows | A table wider than its place scrolls sideways inside its own frame, where a head cannot hold to the page; a long list is paged (D55) |
| D60 | Ghost button loading | The band sweeps the whole box | The band stays inside the button | A button with no fill would show a band where it has no edge |
| D61 | Scroll fade | 100–120px, on full-height editor pages only | At an end with more past it: 24px down; across, a row of items (`scroll-fade-x`: Segmented, the sub-page strip, the format toggles) fades over the widest blank between two items' words and 8px more (`--fade-blank`: its padding and gap, a format toggle's least width less its icon), and a ScrollArea (a table, a row list) casts a 1rem shade at each side instead (`scroll-shade-x`), deepening over the first rem scrolled; while the keyboard is on an item of a row, the row does not fade, so its ring stays whole (D105) | A cue any scroller can carry: a fade where it lands on a word, a shade where the words could fall anywhere (a table's column slack); Laper's would wash out half a short list |
| D62 | Figure columns | Left, in proportional figures | Right, in tabular figures | The contract's `numeric` column lines figures up |
| D63 | Copy field mark | Squeezed below 14px by a long value | Keeps 14px | The mark stays legible |
| D65 | Sidebar foot | Promotion cards (getting started, earning credits); settings and signing out in the account card's menu | The rows an app keeps apart from its pages (`foot`) drawn as the pages are | What leads to a page looks like what leads to a page |
| D66 | Palette while searching | Its skeleton rows have no width, so nothing shows | The rows shown at 35–70% | Laper's layout bug: shown as its code intends, as D9 |
| D67 | List search | Its gallery's search field: a plain field | The same field, a spinner at its end while the list follows, and once something is typed the palette's clear cross; given no width, it fills its place and keeps its width as they come and go | The contract's SearchInput says it is searching and can be emptied |
| D68 | Save failure | Nothing in the footer when a save fails | Why, in red beside Save | The failure is said where the press was made |
| D69 | What one card or entry cannot show | None | A grey line saying so and a small way to put it right, in a Card or a PaneItem | An app must say why a reading is missing, and where to fix it |
| D70 | Readout's place | Always above, at least 44px under the plot's top, covering a high point | Under the mark where there is no room above it | The mark stays in view |
| D71 | Readout total | None | The rows summed under a line, where asked | A stacked chart is read by its sum |
| D72 | Legend | None: Laper's charts have no legend | Its entries drawn as the chart readout's rows, nothing under the pointer; while one is pressed the others fade to 40%, as the readout fades a series not picked out | A chart of several series names them |
| D73 | Swatch | 8px only | Also 10px beside a title, in a drawing's shades, and hatched | A map's legend shows how deep each shade is |
| D74 | Colour on the lens under the keys | A brand ring, nearly unseen on the black colour | The colour grows as under the pointer, ringed (D3) | The keyboard's place must be seen |
| D75 | Phone account row | A 44px sign-out button at its end | The whole row opens the account's menu, the account card's chevron in that slot | One list of places for every width: the account and its menu are the same on a phone |
| D76 | Skip link | None | A small secondary button over the logo's corner, ringed (D3), shown only while it has the focus, moving the focus to the page | A keyboard reaches the page past the navigation |
| D77 | Phone menu search | None | The app's search above the places | The same list on every width |
| D78 | Icon button disabled | Disabled natively: out of the Tab order, no tooltip | Said to be unavailable: focusable, its tooltip shows, a press does nothing | The contract's Button |
| D79 | Icon button loading | None | Laper's Spinner at the icon's size in its place, as Laper's Button shows work | The contract's IconButton shows work under way |
| D80 | Save with a field wrong | Laper never checks a field on Save | Save focuses the first field found wrong and says what is wrong under it, saving nothing | The contract's PageForm, a Base UI form; Laper has no required fields |
| D81 | A table row that opens a page | Not seen: such rows are on project pages, which are not opened | The Table's row lit as under the pointer, the link's hit area over the whole row, ringed 2px inside it on the keyboard as far across as it shows, over the shade at the frame's sides, at the row's corners: a card's where it is the last row of a table that ends the card flush | The contract's RowLink in a TableRow |
| D82 | Card focus | The button's browser outline | The ring (D3), drawn just inside the card's edge | The card's sheet clips anything outside it |
| D83 | The open entry in a side panel | None | Filled, inset and rounded, as the current page is in the sidebar | The entry open must be visible |
| D84 | Dashed separator with no words | Drawn solid: the variant sets only the border's style, over a background line | Drawn in dashes | It does what `dashed` asks; Laper's is a quirk |
| D85 | Colour lens | Buttons: Tab moves between them, a press chooses and closes | Radios: the arrow keys choose and keep the lens open; a press, Space or Enter closes it | The contract's ColorPicker is a radio group |
| D86 | Tree select's levels | None: Laper's selector lists one flat level | The path to the level under the key hint (each step a button, the current one in ink), on a card 288px wide so it reads whole, and a row holding options ending in Laper's chevron | Picking among options nested in each other, built from the selector's hint row and rows |
| D87 | Tree select's results | The selector's rows: a label over a grey line | The same rows, the grey line holding the result's path | Results from every level need their place |
| D88 | Tree select while loading | None: the selector lists what is in memory | The Combobox's search skeletons in the list's place | The options are read from a server |
| D89 | A figure's change | None: Laper sets no change beside a figure | Its words under the name, medium, in the tone's ink (Laper's text-success, the danger ink, grey for neither), the hint after it in grey | The contract's Statistic says how a figure moved, by more than its colour |
| D90 | Legend entries | None (D72) | A readout row: the swatch, the name in grey and the figure in ink, monospaced, a word under the name in grey; in a row over a chart, close after one another | Laper has no legend |
| D92 | Toggle width | 66px, fixed | At least 66px, as wide as its word in medium whether it is on or not | A longer word fits, and pressing one moves none beside it |
| D93 | The mark under a toggle that is on | Slides on a layout spring | Slides on a CSS `linear()` drawn from that spring (`--ease-layout`) | CSS has no spring; the curve is the spring's own |
| D94 | Pagination by links on a single page | No foot | The count, as Pagination's single page | One rule for both paginations |
| D95 | Calendar cells | Collapsed: the cell size its classes name is dropped by its Tailwind | 32px, the size the classes name, the weeks 4px apart | The calendar as it was drawn to be, as compact as Laper's renders it |
| D96 | A date field's error | None: Laper's field has no error | The Field's error, as every other control's | A form says what is wrong |
| D97 | A date's Clear | Shown once a day is chosen | Shown where `clearable` | A required date is not cleared |
| D98 | Month steps | Always pressable | Disabled where the whole month is out of bounds | Nothing there can be chosen |
| D99 | Format toggle focus | Its ring, the brand at 65%, 2px outside the toggle | The same ring 2px inside the toggle, as a segment's (D58) | The row of toggles scrolls sideways, and would clip a ring drawn outside it |
| D100 | A word longer than its line in a tooltip, popover or toast (an address, a path) | Runs on past the card's edge | Broken where it meets the edge | What a card says stays inside it |
| D101 | Where focus is as a dialog opens | On its first button, the round close button, which shows its tooltip: the first Escape closes only the tooltip | On the dialog itself, as a sheet and a drawer have it; Tab reaches the close button first | Opening lights no button, and one Escape closes what opened |
| D102 | Sub-page links side by side, in the row across the top of a narrow window (D7) | None: its settings tabs are full-width rows of a column, where a link turning semibold moves nothing | Each as wide as its name in semibold, in view or not; the one in view brought into view as the page opens, by scrolling the row alone | Opening a sub-page moves no other link in the row |
| D103 | The rows shown, at a list's foot | As wide as its words on each page | As wide as it is at its longest. The foot is one line wherever all it holds fits; where it does not, the count has a line of its own, the controls under it (D28), and the rule before the page size is drawn only while the two share a line | Nothing after it moves from page to page, and the foot breaks into lines only where what it holds does not fit, alike on every page |
| D104 | The page number box | Keeps ASCII digits only, so a full-width one typed with an input method is dropped; Enter that commits a word being composed takes the page | A full-width digit is the digit it is; Enter takes the page only outside a composition | Chinese and Japanese input types full-width digits, and commits with Enter |
| D105 | Focus brought into view near a scroller's edge | Just inside the edge: under a pinned footer or an edge's fade, its ring or glow cut off | Clear of the footer, however tall it stands, and of the fade, its ring or glow in view; a list whose focus stays in its search (the command palette's) still scrolls flush to the option it lights, as Laper's does | What has focus is never hidden (WCAG 2.2 SC 2.4.11) |
| D106 | Keys, a copy button or a switch on a line of text (a sentence, a cell) | On the text's baseline: a 24px keycap sits low and pushes the lines apart, a switch alone in a cell sits high | On the line's middle, standing out past it; in a row that lays them out, as Laper's | A line of text keeps its height, and its words their place |
| D107 | A tooltip on a focus the reader did not move: given back as a menu, a dialog or a confirm closes, as the window returns, or by a script | Its title tooltip opens 600ms after any focus; its Radix one at once on any focus a press did not make, so on the button a dialog gives the focus back to | Opens only on a focus the keys moved (Tab, or the arrows in a toolbar or a group); a focus given any other way shows the ring alone. The pointer resting on it, or the keys moving away and back, opens it | The reader has just used that control: its words would cover what is next to it and take the next Escape |
| D108 | A context menu from the keyboard | Radix's, on the browser's `contextmenu` event alone: on Windows and Linux Shift+F10 and the Menu key open it at the point the browser picks, its first row focused; on macOS no key opens it | Shift+F10 or the ContextMenu key in every browser, not in a field: 2px under what has the focus, at its start, turned above it where the window ends, its first row that can be chosen lit; the focus goes back to what had it, or to the next row's where its row was deleted | The keyboard reaches it on every system, by what it acts on |
| D110 | A notice inside a card | None: Laper sets its notices on open ground (the editor's sync banner over the page, a chat's capsules), none in a settings card | A band, as wide as the card: its wash and mark kept, its edge, drop and coming in let go. Among a card's rows it is one of them, running to the card's sides, 24px in as they are, square but at the card's corners, and ruled as they are: the line across the card from the row before it, none at its foot; in padded content it keeps the padding, on 4px corners | One frame round what is held: an edged notice in a card is a frame in a frame |
| D111 | A Section in a Section | None: Laper's settings groups stand on a page or in the settings dialog, never in another group's card | A titled group: its title and line over a rule and what it holds, no tray or card, run out to the card's edges so its title and rows stand as far in as the card's own; among a card's rows, one of them, ruled as they are by the line across the card from the row before it | A tray and card in a card is a frame in a frame, four deep |
| D112 | A choice with its words in a row of a card or a table's cell | None: Laper's option cards stand in its export dialog's panel, never in a row | The plain mark before its words, 8px on, in ink, the row lighting under the pointer as its rows do; in a card's figure still the option card, as Laper's export panel holds them | An option card in a row is a frame in a frame |
| D113 | A figure's placeholder while it loads | 64px wide and 36px tall (the Writing stats dialog's `h-9 w-16`), whatever the figure's size | Six of the figure's characters wide in its own type (79px in a row, 142px leading a page), as tall as the type in the figure's line, never wider than its column | One rule for every size, holding the width a figure usually takes |
| D114 | Figures side by side | Four fixed columns, 24px apart, across 930px (the Writing stats dialog's `grid-cols-4 gap-6`, 980px wide less its edge and padding) | As many columns as are 188px at least, all as wide, 24px apart (StatisticGrid): four from 824 to 1036px wide, Laper's 930px in the middle. A figure set `align="end"` stands at its column's end, as Laper sets the last two of four, while the grid's figures share one line; where the grid wraps, every figure starts its column | Fits whatever width the row is given, and a figure arriving or changing moves none beside it; where Laper's are laid, the same four columns |
| D115 | Words cut in a dense line: a place in the sidebar, the account, a select's choice, a pill, a segment, a tab's and a sub-page's name, a Tag's words, a legend's name, a card's title, a side panel entry's quiet line, a sheet's cell | Cut with an ellipsis and no way to read the rest, but a sheet's column name, which has the browser's `title` | Shown whole in laper's tooltip while they are cut, measured as it would open: under the pointer, and as the control round them, or a link among them, takes the keyboard's focus; from a whole card, entry or row, which a link stretched over it covers. Where nothing can hover, words wrap whole but in a control that leads or opens | Nothing an app says is lost; the browser's `title` reaches neither the keyboard nor a touch screen, and is not the style's |
| D116 | Names, titles and labels: a page's and a split page's panel's title, a Checkbox's and Radio's label, a side panel entry's name, a fact's name, the name heading the account menu | One line, cut or run past the panel's edge | Whole, over as many lines as they take; a side panel entry's name keeps five characters' room, what is beside it going under it first, and a fact's name stands over its value where the two do not fit (D125) | A name is what a reader looks for, and two cut alike at their start read the same |
| D117 | A table's columns | A sheet is always laid out by the widths its columns name (`table-layout: fixed`, a `colgroup`, the name's `auto`), however narrow its frame | The same once a TableHead is given its `width`; a table given none is laid out from what it holds, each column keeping eight characters (twelve where nothing can hover) or all it holds where that is less. A column given none keeps eight characters, twelve where nothing can hover and a name wraps whole, and below the widths' sum the table scrolls sideways | A short table of figures reads best at its content's widths; a name narrower than eight characters says little |
| D118 | A segmented track narrower than its options | Its options keep their widths and the track runs past what holds it | Never wider than what holds it: the options share it, a label longer than its share cut and shown whole on demand (D115), but never below about five characters (`5ic`, or the whole label where shorter); where they do not fit even so, the track scrolls sideways, fading at an end with more past it, each option then whole, cut only where it is wider than the row; the chosen option and the one the keyboard reaches brought into view, in the row's middle where wider than the room between the fades. One line | Nothing runs out of its frame, a track is one line by design, and a label cut to a letter or two names nothing |
| D119 | The rows of a list: a field's options (a Select's, a Combobox's, an Autocomplete's), a menu's actions, the command palette's commands, each with its line | The chat's @ list cuts an option's name and the line under it with an ellipsis, in its 288px card | Whole, over as many lines as they take | A row is a choice's label, read before it is chosen (D116) |
| D120 | A busy large button with an icon, on a window narrower than 1280px | Its 18px arc takes the place of the 16px icon, and the button grows 2px | The arc drawn at the icon's size, on Laper's 2px stroke, in the icon's place | A button with an icon keeps its size while busy, as it does at every other size and width |
| D121 | Password field | Only on its sign-in pages, drawn as every field there is: 48px tall (44px on a wide screen), on 24px corners, the text medium | Its Input in every state, 36px on 12px corners, the sign-in field's eye at its end | A password in a form stands among Inputs; the sign-in sizes are that page's, its email field's alike |
| D122 | Calendar weeks | As many as the month spans, four to six, so the card grows and shrinks by a row from month to month | Six, the days either side filling them in grey | Opened over its field, the month steps moved a row or two (36–72px) under the pointer from one month to the next |
| D123 | Where the command palette stands | In the middle of the window, so the field moves as what it finds grows and shrinks; the card as tall as what it holds, its list at most 60% of the window | Its top where the middle puts Laper's card at its tallest, half of what the window leaves round it: 134px of a 900px window; the card as tall as what it holds, as Laper's, and what it finds grows down under the field | The field being typed into stays where it is, and at its tallest the card stands where Laper's does |
| D124 | A format toggle's `title` | The reason it is blocked, or its label, cut at 66px | None | Its words are never cut (D92), the contract has no reason a toggle is blocked, and the browser's `title` is not the style's (D115) |
| D125 | A fact, or an inline control given a width, beside its name in a narrow row | Laper's settings rows keep name and content side by side, 80px apart, the name up to 240px, in a 900px dialog that never narrows | Side by side only where both fit whole (80px apart for a fact, 24px for a control); otherwise the value or the control goes under the name, from the row's start, as Laper's stacked settings row | In a 240px column, side by side squeezed the value to a word a line |
| D126 | A place in the sidebar under the pointer, in its column and in the narrow menu | In the column the current page's fill at 66%, and the chevron; in the menu the current page in the muted grey and a row under the pointer in it at 60%; in light 1.3 and 1.0 ΔE from the current page's row | In the column, lit a step off the sidebar (in light the panel's colour, in dark the current page's fill at 40%); in the menu, the current page filled in the accent as in the column and a row under the pointer in the muted grey; never as the current page is filled; the current page's word in medium weight and its icon in ink; in the column the icon gives way to Laper's chevron | In light the row under the pointer read as the current page |
| D127 | A Tag in a line | Pulled in 2px over and under, so it stands out of a tight line | Up to 2px of room over and under, as much as its line leaves | A row with a Tag is as tall as one without, and the gaps the caller sets between tags hold |
| D128 | A link cut short | The ellipsis in the text's ink, with nothing under it | The link cut in itself, the ellipsis in the link's colour, its ring whole; no browser but Firefox underlines an ellipsis, so the hover line stops before it | The ellipsis reads as the link's |
| D129 | A tab's or a sub-page's name longer than its row | The tab as wide as its name | Whole wherever the row is as wide as it; past that, at most the row's content box (as wide as it shows, less its own padding: 2px in a track, 4px or 12px for sub-pages across the top, taken off once), cut and shown whole on demand; brought into view clear of the fades where it fits between them, else in the row's middle, the fades falling on its own insets first; while the keyboard is on it, the row does not fade | Nothing is wider than what it scrolls in, and nothing is cut where it fits |
| D130 | The search at the top of the sidebar's column | Laper's app sidebar has none; its docs' search pill is muted on the page | In the column, the page's colour on the sidebar's canvas; in the narrow menu, muted on the page as Laper's | Laper's muted is the sidebar's own colour in dark, so on the canvas the pill vanished |
| D131 | Radio and Checkbox cards laid out in a row | Each as wide as what holds it (Laper only stacks them) | In a row, each as wide as its words, the row's room left over shared among them; a label wraps at its spaces, and a word is broken only where the row has not the room for every card's words | Cards of one width broke a word in a card with room beside it |
| D132 | A SplitPage's side panel header, beside the main panel | In the page's gutter, 20px out from its entries | At its entries' 12px, its actions ending where they do | It heads the column they make |
| D133 | Sidebar, folding | Its rows, search and account card take their folded layout as the fold begins and tween their width on a curve of their own, so their icons leap to the column's middle and slide back | Every key goes straight from where it stands open to where it stands folded, on the column's one tween; the words and the logo fade as the column cuts them off, and are gone once it has folded | Laper bug: what moves goes back on itself |
| D134 | What a Section holds while it is read again | A page being read draws skeletons; nothing was found marking what is read again in place | Faded to 60% until the new answer comes, 150ms late and over 300ms, and back at once | As D33: what is shown is seen to be on its way out, and a quick answer does not flicker |
| D135 | A table while it loads | A rule under every row of its loading sheet, the last too | None under the last, as under the table's | At a card's foot the rule ran along the card's edge, and went as the rows came |
| D136 | The ring of a column's name that sorts | None of its own (D3) | 3px clear of the name, inside the head, where a control's ring hugs its edge | The button has no edge: hugging it, the ring touched the first letter |

## Verifying parity

Measurements and audit reports live outside the repo, in `~/.config/magpie/laper/` (see its
README). `work/parity/lib.mjs` drives Laper and an app with real input over CDP and samples
computed styles frame by frame. After a change, re-run the probes for the components it
touched, and compare against the reports in `ui/parity/`.
