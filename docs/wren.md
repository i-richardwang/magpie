# The wren style

`wren` is the quiet, neutral style that two of the apps Magpie serves each keep a copy of: a
near-black brand, hue kept for status, the system's typefaces, springs under a press. This
document is the standard every change to it follows. What it shares with every other style
is in `docs/contract.md`, which comes first: a component the contract names is drawn here,
not designed here.

## Principles

1. **Draw what the source draws, as its product uses it.** The source is the library both
   apps' copies were taken from, as its current release draws it: a component's look, geometry
   and motion are read from it live, in both schemes and every state. The apps' copies are
   older; they move to this drawing when they take wren. The library's demos show a component
   bare; LobeHub, the product built on it, pads, spaces and aligns it where it uses it, and
   since an app's class may only place a component (the contract), wren draws that into the
   component. What is read comes in this order: the product's real use; then the rules every
   page keeps (nothing drawn over another, no words out of their box, even spacing in a box,
   what should line up within a pixel, hover unlike chosen, no ring cut off); then the
   library's demo, which yields to both, the difference recorded in the register below. Where
   the library has no component, part, size or state the contract asks for, it is drawn from
   the library's nearest part (a Meter as its progress line) and recorded in the register.
   Where nothing comes near, it is not drawn here until the owner agrees how.
2. **The contract decides what it takes.** Names, props and behaviour are the contract's and
   Base UI's, not the source's: `variant` not `type`, `sm` not `small`, `onValueChange` not
   `onChange`. What only wren has is added beside the contract's props.
3. **Built on Base UI.** Where Base UI has the part, the component dresses it, as Base UI's
   documentation asks; where it has none, it is built with `useRender` and `mergeProps`.
4. **Nothing waits for a use.** A token, a class or a helper arrives with the component that
   reads it.
5. **Its colours are the source's**, as its current release draws them in both schemes: the
   status hues, the greys a hint and a placeholder are set in, a link's blue, danger's ground
   and its steps under the pointer. None is deepened, though the faintest read below 4.5:1.
6. **It names nothing of its sources.** Its files land in apps, so they say what a thing is,
   never where it came from.

## Stylesheets

```
registry/styles/wren/index.css          the style's sheet an app imports, after the contract's role names: the sheets below, in this order
registry/styles/wren/tokens.css         tokens: wren's own names, and the values of the contract's roles and wren's own, grouped by what they are
registry/styles/wren/base.css           the page components are drawn against, the focus ring, reduced motion, and the rules many sheets apply
registry/styles/wren/parts/*.css        a drawing more than one component wears, imported in layer(components.parts)
registry/styles/wren/components/*.css   a sheet to each component, imported in layer(components)
```

- **Everything wren sets holds under its root**, `:root[data-style='wren']`, which the app puts
  on `<html>`, so nothing of wren's reaches a page another style draws. A token's name is
  declared to Tailwind by `@theme inline reference`, as `--color-fill: var(--color-fill)`, so
  Tailwind writes the utility that reads it and no value: the contract's roles once for every
  style, in `styles/contract/roles.css`, and wren's own in `tokens.css`, with how each step of
  the type scale is set beyond its size (`--text-body--line-height`). Every value is set in
  `@layer theme` on wren's root. A base rule on the root itself is written on it
  (`:root[data-style='wren'][data-theme='dark']`); one on what is inside stands in
  `:where(:root[data-style='wren'])`, so it weighs what it would on its own. A keyframe stands
  at the top level of its sheet, where Tailwind keeps it, named as a class is
  (`wren-spinner-turn`); a sheet that turns as another does uses that one's keyframe.
- **A component's look is its sheet's**, in plain CSS under classes of its own. Its `.tsx`
  names those classes and the parts' it wears, and carries no utilities, so nothing has to be
  merged. The one utility a component names is Tailwind's `sr-only`, on words only a screen
  reader hears: it draws nothing, and is the same in every app.
- **The cascade decides between sheets, not the order they come in.** The parts stand in
  `components.parts`, a layer inside Tailwind's components layer, so any rule of a component's
  sheet outranks any rule of a part's, whatever their selectors weigh; a utility an app passes
  outranks both, as the utilities layer comes after the components layer. No selector is
  doubled to outweigh another sheet.
- **In each layer a sheet comes after the sheets of what its module renders**, and otherwise
  by name, so a component that places another wins where both set one thing. The order is the
  code's: `scripts/ownership.ts` derives it from the modules, and the build fails where
  `index.css` differs, printing the order it wants.
- **Classes** are `wren-<component>`, then `wren-<component>-<part or modifier>`: `wren-button`,
  `wren-button-sm`, `wren-button-icon`. Blocks stand in the order they apply: the box, its
  sizes, its looks, what a prop adds, its parts.
- **State is read from what Base UI writes**: `[data-disabled]`, `[data-checked]`, `[data-invalid]`,
  `[data-pressed]`, `[data-open]`, `[data-starting-style]`. A state Base UI does not mark, the
  component marks the same way (`data-measured` on a measured track). Not from `:disabled` or an
  ARIA attribute, but where that is the state's only source: `aria-current` on a link or a step (a
  place in the sidebar, a sub-page, a side panel's entry, the page in view of a Pagination),
  `aria-disabled` on a pagination step that leads nowhere (the contract's `StepLink`), `aria-busy`
  on a list whose options are on their way (the contract's mark on what holds a search's results),
  `aria-pressed` on an IconButton (on a trigger, Base UI's `data-pressed` says its popup is open),
  and `:disabled` on a native button that is no Base UI part (a sidebar row, a date panel's steps,
  days and Today).
- **Each class is drawn by one sheet**, and each component's look reaches another only by what
  that one offers. `scripts/ownership.ts` holds every sheet and module to these rules, and
  `bun run build` fails on a break:
  1. A class is the subject of selectors in one sheet alone, its own. Another sheet may name it
     only as where it stands (`.wren-card .wren-tag` is tag.css's: a Tag in a card).
  2. A module names its own sheet's classes and the parts', and no other component's, through
     a constant it imports or otherwise.
  3. A class a module puts on a component it renders (by `className`, or a prop named
     `…ClassName`) places that component and does nothing more: where it stands (position,
     inset, z-index, margin, its alignment in what lays it out, its grid or flex placement,
     order, vertical-align), its width and height and their bounds, the custom properties its
     sheet or a part reads, and `@apply wren-reveal`. It draws nothing inside it. A component's
     class on a part's element extends the part, and may set anything. A part's module may
     render a component, and puts no class on it: a part stands under every component, so it
     could not place one.
  4. Two parts' classes on one element set nothing in common, since only their order would
     decide between them.
  5. `index.css` imports the parts, then the components, each in the order above.
- **A component that wants what it holds drawn otherwise asks through what that one offers**: a
  prop or a variant the contract or wren names, or a custom property its sheet reads
  (`--wren-<component>-<what>`), falling back to its own value, which the holder sets on its own
  class (`--wren-kbd-ink` on a SearchInput's keys). It never redraws what it holds.
- **Each variant is reached by its own modifier** (`.wren-accordion-filled`), never by leaving
  the others out (`:not(.wren-accordion-outlined)`). What some variants share is a custom
  property each of them sets.
- **A component's spacing is its own.** An app's class may only place a component, so it looks
  right with nothing added where it is used: padding in a box is even unless the source means
  otherwise, the words under a heading start where the heading's words do, and a tile's words
  stand clear of its edges. A distance that follows from others is written as that relation,
  a `calc()` over the custom properties they are set by, so it holds as they change.
- **Colours are role tokens.** One that changes with the scheme and is not a token is one
  `light-dark()` of its two values; there is no `.dark` selector.
- **A token one component needs lives in its sheet**, on the component's class, named
  `--wren-<component>-<what>`. It moves to `tokens.css` when a second component reads it. A
  role's steps under the pointer and pressed (`brand-hover`, `danger-active`) stand beside the
  role in `tokens.css`, whoever reads them. A role every style has is named as the contract
  names it (`ink`, `line`, `page`).
- **The parts** (`parts/`), each named for what it is and not for any one wearer. What a wearer
  draws apart, it sets as the part's custom properties on its own class (`--wren-overlay-inset`
  on `.wren-dialog`). A drawing a second component comes to need becomes a part; it is not
  borrowed from the first.
  - `button.css` (`ui/wren/button.tsx`): the Button, which an IconButton, a ConfirmButton and
    the frame's and a toolbar's buttons are drawn from.
  - `choice.css`: the box and the label a Checkbox and a Radio hold their words in.
  - `clear-button.css` (`ClearButton`, `ClearButtonRoom`): the cross that empties a Select, a
    Combobox, a DatePicker and a SearchInput, and the room it takes while there is nothing to
    empty; it shows and fades itself, and its wearer only places it.
  - `field.css`: the labelled control a Field and a SettingRow are, as far clear of its
    neighbours as what stacks it sets (`--wren-field-clear`).
  - `fold.css`: the panel that opens and closes by its height, which a Collapsible's, an
    Accordion's and a FormGroup's sections wear, each naming the height Base UI measures for it
    (`--wren-fold-height`).
  - `input.css` (`inputShell`, `InputSlot`, `InputStack` in `ui/wren/input.tsx`): the shell every
    field that is typed into is drawn in, its look the `field` tokens; the words beside what is
    typed; and the placeholder of a field typed into on one line, drawn over its control on the
    control's own line and as far in, so it stands where the browser's would, but cut with an
    ellipsis wherever the caret is. The control keeps its `placeholder`, unseen, for assistive
    technology and for `:placeholder-shown`, which shows the drawn one. A field with no shell
    (a Combobox's search, the CommandPalette's) sets its type and `--wren-input-control-inset`
    on what holds it.
  - `listbox.css`: the list of options a Select, a Combobox and an Autocomplete open.
  - `menu.css` (`ui/wren/menu.tsx`): a Menu's card and rows, which a ContextMenu wears too.
  - `overlay.css` (`ui/wren/overlay.tsx`): the header, body and foot inside a Dialog, a Sheet
    and a Drawer, and the veil, viewport and motion of a panel on an edge of the screen
    (`EdgePanel`).
  - `progress.css`: the line a Progress is, and a Meter in a tone's hue.
  - `resize-edge.css` (`ResizeEdge`): the edge the sidebar and a side panel are resized by.
  - `ruled-row.css`: the row a group of settings holds, a RowList's and a SettingRow's.
  - `scroll-area.css` (`ui/wren/scroll-area.tsx`): the ScrollArea that a table, a page and a
    dialog's body scroll in.
  - `track.css` (`ui/wren/track.tsx`): items in a row on a rounded ground, the chosen one under
    a thumb that slides to the next, which a Segmented, Tabs, a Page's sub-pages and a
    ToggleGroup's segmented look wear.
  - `trigger.css` (`triggerBox` in `ui/wren/trigger.ts`): the field a choice is shown in and
    opened from, a Select's, a Combobox's and a DatePicker's.
- **Focus** is `@apply focus-ring` on what takes it, or `@apply focus-ring-after` where the
  ring goes round its `::after`, a box it acts for that reaches past it (a card's link), the
  offset set as `--focus-ring-offset`. A component that draws its ring on another element
  reads the `--focus-ring-*` variables.
- **A ring is never cut.** `--focus-ring-reach` (`base.css`) is how far it stands out of what
  it rings, and it stands out only as far as what holds it leaves room for (`--wren-outdent`),
  drawn inside what it rings where that is none. What cuts off what it holds keeps that much
  free round it as padding; what scrolls keeps it in view as `scroll-padding`, with whatever is
  laid over its edge added on that side (a fade); or what it holds draws its ring inward,
  `--focus-ring-offset` below nothing (an edged Accordion's heading, an item of a track or a
  toggle in a row that scrolls, a table's row). A section that folds (a Collapsible's, an
  Accordion's, a FormGroup's) cuts off what it holds only while its height moves (`fold.css`,
  D91), so what it holds keeps no room for a ring. A fill that stands out past the words it
  lights (a Collapsible's button) reaches as far as `--wren-outdent`, which what cuts off at its
  own edge sets to none for all it holds, and a box in there with room at its sides (a card, a
  dialog's body, a row) sets it back. Where a Truncate's only words are a TextLink, the Truncate
  shrinks to the link and rings it, and the link hands over its own ring
  (`--wren-text-link-ring: none`).
- **A row of items that scrolls sideways fades** at an end with more past it (`@apply
  wren-fade-inline`, `base.css`): the mask is on what scrolls, never on its ground, so a track
  keeps its edge and its rounded ends. It fades over the widest blank between two of its items'
  words, which the wearer sets from its own padding and gap (`--wren-fade-blank`: a track's two
  insets and its gap), and 8px more, so a word always shows fading. Its scroll padding keeps the
  chosen item and what has the focus clear of the fade, and of the wearer's inset
  (`--wren-fade-inset`), where it fits between the two; one wider stands in the row's middle,
  the fades falling on its insets first. The chosen one is brought into view by scrolling the
  row alone (`useScrollingRow`); the one the keyboard reaches, by scrolling the row and the page
  to it. While the keyboard is on an item, the row does not fade, so the ring is whole.
- **No item is wider than its row; only a shared row that scrolls changes its items.** An item
  (a track's, a toggle's) is at most `100%` of its row, the row's content box: as wide as it
  shows, less its inset, taken off once. A row whose items fit cuts nothing but what sharing it
  takes. The row is marked `data-overflows` while its items, laid out without the mark, run past
  it (`useScrollingRow`, measured with the mark taken off, so it settles at once); under the
  mark a shared track's options take their whole words rather than their five-character floor.
- **What scrolls sideways and does not know where its words fall shades** (a ScrollArea across:
  a table, a code block, a row list; a table's names strip): a 16px shade at each side with more
  past it, `--color-shadow` at 8% in light and 48% in dark, deepening over the first 16px
  scrolled (`@apply wren-shade-inline` on what holds the scroller, `wren-shade-inline-scroller`
  on the scroller). A fade there could land on a column's blank.
- **Under the pointer nothing looks chosen.** Hover stands between rest and chosen: it never
  takes the chosen one's fill (its ink, where its fill is the others'), whatever its words'
  weight, and never takes the chosen look from the chosen one. A bare icon square stands on the
  faintest fill under the pointer, a pressed or lit one on the next.
- **What shows only under the pointer** (a field's clear button, the actions on an
  Accordion's heading, the sidebar's fold button, a code block's copy button) is one rule:
  what it belongs to writes `@apply wren-reveal-host`, and it writes `@apply wren-reveal`
  (`base.css`). It shows while the pointer is over what it belongs to or the keyboard's focus
  is in it, and always where nothing can hover; until then it takes no press. It keeps its
  room while hidden and comes by its opacity, so nothing beside it moves.
- **Motion** in a sheet uses the duration and curve tokens, or a timing of the component's
  own declared on its class (`--wren-dialog-enter`); never a bare value. What moves on a
  spring gets its transition from `ui/wren/transitions.ts`, which ends it at once for a reader
  who prefers less motion, as `base.css` does for the sheets.

## What floats

A tooltip, a menu, a select's list, a popover, a dialog: each is Base UI's part, and they
share one footing (`styles/wren/components/popover.css` is the smallest whole example).

- **It portals as Base UI portals it**, with no container given: to the end of `<body>`, or
  into the popup it was opened from, so it comes after that one and goes with it. The app
  keeps its own layers inside its root (`isolation: isolate`, `docs/contract.md`).
- **One step stacks the popups**, `--z-index-popup`, set on the positioner: a later popup
  covers an earlier one by coming after it in the document. The toasts' viewport stands ten
  above it, so a toast raised from a dialog or a menu is not under it.
- **Its surface** is `raised`, edged by a hairline drawn with its shadow:
  `box-shadow: var(--shadow-md), 0 0 0 1px var(--color-raised-line)`. A shadow is a step of
  `--shadow-*` by how large the thing is: `sm` for a tooltip, `md` for a menu, a list of
  options, a popover and a toast, `lg` for a dialog, the command palette, a date picker's
  calendar and a chart's readout.
- **It opens and goes by Base UI's marks**, on the popup: where it comes from and returns to is set
  under `[data-starting-style]` and `[data-ending-style]`, which side it is on is read from
  `[data-side]` (where it landed, not where it was asked for), it grows from
  `var(--transform-origin)`, leaves on `--ease-accelerate`, faster than it came or as fast, and does
  not move at all under `[data-instant]`. How long one kind takes is its sheet's
  (`--wren-<component>-enter` and `-exit`, or one duration where it leaves as fast as it came, as a
  menu's `--wren-menu-folding`).
- **Its width is capped by `--available-width`** on the popup, and any fixed cap goes on an
  element inside it: Base UI sets that variable to `max-content` while it measures.
- **What opens it is the caller's element**, given to Base UI's trigger as `render`, so it
  keeps its own role and name. A menu's or a popover's trigger is marked `data-pressed` while
  its popup is open, which a tooltip's is not: a button reads that mark to stay pressed.

## Components

- **Class names are joined with `clsx`**; a list that never changes is one string.
- **What only wren's takes** is added to the contract's props as `type XProps = ContractProps &
  { … }`, exported under the contract's name.
- **Sizes** are `sm`, `md` and `lg`, `md` unless given.
- **Icons a caller passes are nodes**, sized by the slot they land in. Glyphs a component
  draws itself (a chevron, a cross, a tick) are Lucide's, from `lucide-react`, but for the
  small solid triangles the source draws itself: a submenu's arrow (`menu.tsx`) and a
  Collapsible's (`collapsible.tsx`).
- **Words a component says for itself** come from the contract's `Labels` (`useLabels`), in
  English and in Chinese. A new word is added to both.
- **A file imports the files beside it, the contract and packages**, and nothing else.
- **Comments say what a thing is for and why it is so**, in plain English, as if it had always
  been this way: no history, no comparison with what it replaced.

## Deviation register

Each entry names what the source draws, what wren draws instead, and why. Every entry has the
owner's approval; a new one waits for it before the code that needs it lands.

An entry's number is fixed, as the parity reports cite it; a removed entry's number is not used
again, so the numbers skip.

| # | Where | Source | Ours | Why |
|---|---|---|---|---|
| D4 | Status at work | A pulsing dot for work under way | No pulse; work under way is the Status's `icon`, a turning ring in the dot's place | No tone of the contract's means work under way |
| D5 | Meter | None | The progress line, in success, warning and danger for its tones | The contract's Meter, drawn from the library's nearest part |
| D6 | Spinner and reduced motion | Stops | Keeps turning | Still, it would read as stuck (the contract) |
| D7 | Scroll area focus | Takes focus and shows nothing | The focus ring on its viewport | A keyboard sees where it is |
| D8 | Password show/hide | Passed over by Tab | A toggle reached after the field, named, pressed while the password shows | The contract's toggle |
| D9 | Confirm dialog | A close button in its corner | Cancel and the action only | The contract settles a confirmation's two buttons |
| D10 | Drawer height | Fixed at 378px | As tall as what it holds | The contract's Drawer |
| D11 | Group folding | Only a boxed group folds | A group under its rule folds too | FormGroup's `collapsible`, which lets any group fold |
| D13 | Tabs that do not fit | The tabs past the edge are gathered in a menu at the track's end | The track scrolls sideways, fading at an end with more past it; no tab is wider than the track's row (its content box, less its 3px inset), its name cut there and shown whole on demand; the tab in view and the one the keyboard reaches are brought into view by scrolling the track alone, clear of the fades where it fits between them, else in the row's middle, the fades falling on its insets first; while the keyboard is on a tab the row does not fade, so its ring, drawn inside it, is whole. A Page's sub-pages do the same | One way for every style's Tabs to outgrow its row; nothing wider than what it scrolls in, nothing cut where it fits, and focus never faded |
| D14 | Copy field, long value | Cut off at the box's edge | Scrolls sideways, its scrollbar hidden | All of what is copied can be read |
| D15 | Combobox's light | The searching select lights the chosen option as it opens, and none where nothing is chosen | The chosen option lit as it opens, or the first where none is, and the first match as one types | The contract's Combobox: Enter always takes an option |
| D16 | Pagination with one page | Disabled steps round a lone "1" | The count alone | The contract's: on a single page there is nothing to step |
| D17 | Account in the sidebar | The name alone, its row 48px | The name over a line on the account (12/16, grey), its row 58px where it has one | The contract's SidebarAccount `detail` |
| D18 | Account menu | A 300px card pinned over the trigger: who is signed in, figures on their use, then the menu | A Menu under the trigger: who is signed in, as LobeHub heads its card, then the app's rows | The contract's SidebarAccount: what the menu holds is the app's |
| D19 | Narrow window | One 44px header holding the menu button, the page's title and its actions | A 44px bar (the menu button and the logo) over the page's own header | The contract's one list of places: the bar is the sidebar's, the header the page's |
| D20 | The sidebar's fold button | Shown while the pointer is over the sidebar | Shown while the pointer is over the sidebar or the keyboard's focus is in it | A keyboard sees what has the focus |
| D21 | Page header | 44px, a taller control spilling out of it | At least 44px, growing to hold a taller control | A control is never cut off |
| D22 | Skip link, retry, danger | None in the app's frame or its settings groups | A skip link drawn as the docs site's, shown only while it has the focus; a section that could not be read says so on its empty line with a small Button to read it again; a danger section titled in `ink-danger` | The contract's AppShell and Section, from the source's own pieces |
| D23 | Icon button disabled | Disabled natively: out of the Tab order, no tooltip | Said to be unavailable: focusable, its tooltip shows | The contract's Button |
| D24 | Descriptions of figures | None | `justified`: each value at its row's end in figures of one width | A list of numbers reads down its column |
| D25 | Descriptions loading | None | DescriptionsSkeleton: Skeleton bars in the list's own grid, hidden from assistive technology | A list keeps its place while it loads |
| D26 | Save at rest | Enabled in the form's own demo; disabled in the app's save bar | Disabled until the draft has changed and is ready | The contract's rule, as the app's save bar has it |
| D27 | A save that failed | Not said in the footer: the app raises a toast | The reason at the footer's start, in the danger colour, said as an alert | The contract says a failure where it is saved |
| D28 | A row lit in a list | The row is itself the tile: 12px in, 8px rounded, rows 2px apart and unruled | A tile 4px inside the ruled row, 8px rounded, filled over 150ms, the text 12px in as the source's | A list keeps the rules of a settings group |
| D29 | A setting's `width` | One control column | Every kind of control in the one column; an inline control given no `width` keeps its own size, and given one stands in the column | The source has one width |
| D30 | A setting holding a Segmented | None | Inline and given no `width`, the Segmented at its own size at the row's end, stacked under its name on a phone as a switch's row is | A small control is laid out as the switch is |
| D31 | Card | No card of its own: a block's surface, the layout left to the app | The outlined block's surface, 12px rounded as the app's summary card, its edge deepened under the pointer where it opens a page; an icon on a square avatar's tile where the app gives one | The source gives the surface only |
| D32 | A side panel's entry | Every row acts and leads with an icon, a chat's icon where it is given none | An icon or an Avatar only where the app gives one (the contract's `avatar`); an entry that opens nothing is not lit | A row that opens nothing must not look as if it did; an entry with no mark of its own is not given another's |
| D33 | What a card or entry cannot show | None | Its reason and a way to put it right: on a card, drawn as a section's failure line (D22); on an entry, in its figure's place at the row's end, the reason quiet before a small Button | An app must say why a reading is missing, and where to fix it |
| D34 | Colour choice by keyboard | Not focusable | Tab reaches the chosen colour, ringed, its name in a tooltip; the arrow keys choose | The contract's ColorPicker is a radio group |
| D35 | Colour choice at rest | Nothing chosen is possible | One colour is always chosen | The contract's value |
| D36 | Swatch, middle size | None | 10px | A legend beside a title |
| D37 | A link that is a name in a table | Links in the link colour, as in running text | In the cell's ink, underlined under the pointer: the row sets TextLink's `--wren-text-link-ink` and `--wren-text-link-hover-line` | A column of names reads as a list, not as a page of links |
| D38 | Radio rows in a menu | None: the menu has checkbox and switch rows only | Base UI's radio group and radio items, drawn as the checkbox row under a group heading | One choice of a few, in a menu |
| D39 | Leading figure | No large statistic in 6.16 | The apps' leading figure, the change beside the name in its tone | The source's own is deprecated |
| D40 | Legend in a column | Names in a row only | Entries one under another, each the row legend's entry stretched to the column, its word and figure at the line's end as a readout's row has them | A legend beside a chart |
| D41 | Readout rows | Listed last series first; no row dimmed, no total | In the order given; a row dimmed as its legend entry is, and a total under a rule | One order in every style; picking a series out, and a sum |
| D42 | A side panel's edge under the pointer | A tab mid-edge to fold it, the line parted round it | The line lit whole, no tab | A SplitPage's side panel does not fold |
| D43 | A side panel on a narrow window | Opened over the page: a modal below 1280px, or a drawer | Under the main panel, across the card, not resized | The content stays in view; the contract opens no drawer for it |
| D44 | A one-of toggle group | Keeps one on: pressing it again does nothing | Pressing the one that is on leaves none | The contract's ToggleGroup is things on or off; one always on is a Segmented |
| D47 | Command palette's field end | "Ask AI" with Tab, once something is typed | Esc, always | No AI to ask; Esc closes it |
| D48 | Command palette's results | Unnamed in a search | Each group named | The contract's results come in named groups |
| D49 | A date panel's keys | None: the panel takes no keys | The arrows, Page Up and Down, Home and End, as the contract's | A keyboard reaches every day |
| D50 | A date picker's trigger | An input a date is typed into | A button that opens the calendar | Typing needs a parser for every language's dates |
| D52 | Today in a date panel | Only with `showNow` | Always | The contract's Today |
| D53 | A date panel's caption | Opens a month's and a year's panel | Names the month; « » step a year | Year steps reach as far; fewer panels to learn |
| D54 | A date picker in dark | Edged on the page | Edged, as the original, where wren's Input and Select are filled | It follows its original |
| D55 | A code block under the keyboard | Its copy button and language stay hidden; only the button's ring shows | Shown while the keyboard's focus is in the block, as under the pointer, but for the language's name while the copy button has it, so nothing lies over the button's ring | One sees what Tab reached |
| D56 | A disabled drop zone under the pointer | Its edge lit | Not lit | Nothing that cannot be used looks as if it could |
| D57 | A file's bar in a drop zone | An 8px bar of its own | wren's Progress, 4px | One Progress in the style |
| D58 | A filter only on or off | None: every filter opens a menu | FilterToggle, the filter's button without its arrow, saying whether it is pressed | A filter with no values to pick |
| D59 | Clearing every filter | Clear in each filter's own menu | A Clear all at the row's end, where the app gives `onClear` | One press to start over |
| D60 | A sortable column's header | Only the sorter is pressed, and it names the next order in a tooltip | The column's name and the sorter are one button, named by the name, with no tooltip | The contract's TableHead: a press on its name asks for the next order |
| D61 | A Button at work | A ring grows in before the words, and the button widens by it; with an icon, it takes the icon's place | The ring in the icon's box; with no icon, over the words, which are hidden and still name the button. The button keeps its size | Work under way moves nothing beside it |
| D62 | A button under a press | The two copies differ: one gives every look, the text one too, on a spring run by script; the other every look but the text one, while pressed (`:active`), on a quick ease | The edged and filled looks give a little (0.98) while pressed (`:active`), on a curve drawn from the first's spring (`--wren-button-press`); a ghost button, an IconButton, a toolbar's and the frame's buttons stay still | The press is the browser's, so it ends with the press, even on a button disabled under it; a button with no edge or fill has no box to give |
| D63 | Scale under reduced motion | The same scale as with motion: a press, the pointer over a dialog's close button | No scale: a button, a Segmented's option, an overlay's close button stay their size | Less motion is none, not a quicker one |
| D64 | SearchInput's keys | Laid over the field's end, over what is typed | In the field's end, after what is typed, which stops short of them, while the field is empty and the focus is elsewhere; then the clear button's room takes their place | Nothing typed is hidden under them, and none of the field's room is held for what cannot show |
| D65 | The end of a SearchInput or an Autocomplete | Made as what stands there comes: a spinner, the clear button | Kept, as wide as what can stand there at once: the clear button's room always, the keys' too while they show. The field's own width never follows it: given none, it is as wide as its place, or 240px where its place is as wide as what it holds | What is typed does not move as a search starts or ends, and nothing beside the field moves as the focus comes |
| D66 | A CommandPalette searching again | Rows of placeholder under what was found last | What was found last, faded, until the answer comes; placeholders only where nothing has been found yet | The list does not grow and shrink with each key, and what was found stays (the contract) |
| D67 | Pagination's pages | The ends and two pages each side of the one in view, 5 to 9 in all; a step as wide as its number | Always as many, near an end too; a page's step as wide as the last page's number, and the count of rows held to its widest. Where the foot has no line for them, one page each side, then none, then the page in view alone. The count, the steps and the size stand 8px further apart than the steps do from each other only where they share a line, so steps on a line of their own have all of it | No step moves as the pages turn, and none is cut on a narrow card |
| D68 | The sidebar's fold button and the account's arrow | Opened by their width as the pointer comes into the sidebar, 0 to 32px and 0 to 14px | Their room kept while hidden; they fade in | A long name's end does not jump each time the pointer comes in |
| D69 | What shows only under the pointer, on a touch screen | Never shown, but for a code block's copy button; a date picker's clear button, unseen over its icon, still takes a tap | Always shown where nothing can hover; until it shows, it takes no press | Nothing brings it out on a touch screen, and nothing unseen acts |
| D70 | An edged Accordion's heading as it opens | Its padding below drops from 12 to 8px | 12px, open or shut | The item under it does not jump |
| D71 | A Collapsible's button or an Accordion's heading in what cuts off at its edge (a ScrollArea, a side panel) | Its fill stands 8px out past its words, and is cut there | Its fill within its holder, its words 8px in | A fill and its ring are never cut |
| D72 | A ToggleGroup wider than its place | Cut off at its edge | Scrolls sideways, its scrollbar hidden, fading at an end with more past it; each toggle ringed inside it and never wider than the row, its words cut there and shown whole on demand; the one the keyboard reaches brought into view as Tabs' (D13) | All of it can be reached, as Tabs' track (D13) |
| D73 | A table's row | As tall as what it holds: 47px with words, 49 with a small control, 57 with a middle one | 49px whatever its line holds, a middle control too: a cell's line, set as any line of text is, centred on the row, each mark in it on the line's middle (D76); only what is taller than a control (two lines) makes its row taller | A row does not change height as its cells change, and nothing in one row stands higher than the rest |
| D74 | A field in a row (a Field laid out `horizontal`, a SettingRow) | The name centred on the control and what is under it: an error moves both, and beside a tall textarea the name stands halfway down | The name's first line and the control's share a baseline: the line the control's words stand on (what is typed, a select's choice, a textarea's first line, a choice's first option, a button's label, plain words), or the middle of a control with no words (a Switch, a box, a colour, an icon alone, D76). The row is as tall as the two set so, a row of words or a small Button no taller than they need. A hint or an error grows the row downward. The control stands in a column at the row's end, a third of the row and never under 240px, as a SettingRow's, so fields one under another line up; below 576px the name stands over it | Nothing moves as an error comes and goes, and no row is taller than what it holds |
| D75 | A section's head | As tall as its tallest control, 57 to 72px, the controls centred on the title and its line | 57px whatever it holds: the controls on a slot as tall as the title's line, beside it, a taller one standing out into the head's padding | Sections side by side start their cards level |
| D76 | Beside a line of text | A Checkbox's or Radio's box centred on all its words; a Tag and a Status on the line's baseline, spreading the lines apart; an Avatar on a line of its own | The box on the first line; a Tag on the line's middle, standing out of a shorter line; a Status filling the line from its top, its dot on the line's middle, its words cut where they run past their room and shown whole on demand (D86), the dot kept whole; a mark with no words (an Avatar, a Swatch, a colour to choose, a dot alone, a Switch, a box with no words, an icon's box, a Skeleton) on the line's middle, whatever its size, by a strut of the line's type it holds, and what starts with one (a Button's icon, an Input's prefix) on its words' line | Each stays on its line as the words wrap, and lines stay evenly spaced |
| D77 | A Status by a page's title | 4px from the title, as whatever stands by it | 12px, as far as a Tag's words stand; its dot 8px from its own words; where the two do not fit on one line, under the title, starting where the title starts | Its dot reads with its words, not with the title |
| D78 | A tooltip on a focus the reader did not move: given back as a menu, a dialog or a confirm closes, as the window returns, or by a script | Opens at once on any focus that shows a ring, a focus given back included, after a menu opened by the pointer too | Opens only on a focus the keys moved (Tab, or the arrows in a toolbar or a group), a group's shared card too; a focus given any other way shows the ring alone. The pointer resting on it, or the keys moving away and back, opens it | The reader has just used that control: its words would cover what is next to it and take the next Escape |
| D79 | A context menu from the keyboard | `ContextMenuTrigger` opens on the browser's `contextmenu` event alone, at the last point the pointer was (the window's middle where it has been nowhere); no key of its own, so none on macOS | Shift+F10 or the ContextMenu key in every browser, not in a field: 6px under what has the focus, at its start, as a Menu under its trigger, turned above it where the window ends, its first row that can be chosen lit; the focus goes back to what had it, or to the next row's where its row was deleted | The keyboard reaches it on every system, by what it acts on |
| D81 | An Alert inside a card | Edged and rounded wherever it stands; a band (`banner`: no edge, square) only where asked, as LobeHub heads a pane with one | Inside a framed surface, a band without asking: its tint and mark, no hairline. Among a card's rows it is one of them, running to the card's sides, 16px in as they are, square but at the card's corners, and ruled as they are: the fainter line, 16px in across its tint, from the row before it, none at its foot; in padded content it keeps the padding, on 4px corners | One frame round what is held: LobeHub's `DESIGN.md` takes hierarchy "from tonal surfaces and borders first" and says "Don't mix rounded and sharp corners" |
| D82 | A Section in a Section | A FormGroup draws its card wherever it stands; `borderless` (its head over a rule, no card) only where asked | Inside a framed surface, the borderless group without asking: its head over a rule in the fainter line, 16px in, then what it holds, no tray or card, run out to the frame's edges; among a card's rows, one of them, ruled as they are by the fainter line, 16px in, from the row before it | A card in a card is a frame in a frame; "most cards need none, just a colorBorderSecondary edge" (`DESIGN.md`) |
| D83 | Boxed Descriptions inside a card | Edged and rounded wherever it stands | Inside a framed surface its edge goes; its rules and its names' fill stay | A frame in a frame |
| D84 | A CodeBlock inside a card | 8px round wherever it stands; edged in its outlined look | Inside a framed surface 4px round, concentric with the frame's corner, and never edged: outlined, it keeps the fill | Concentric corners, and no frame in a frame |
| D85 | A figure's placeholder while it loads | A bar 42% of its tile wide (PageSkeleton's `statValue`) | Six of the figure's characters wide in its own type (94px in a row, 117px leading a page), a figure's line tall, never wider than its column | One rule for both sizes and every style, holding the width a figure usually takes |
| D86 | Words cut in a dense line: a place in the sidebar, the account, a select's or a date's value, a segment, a tab's and a sub-page's name, a Status's and a Tag's words, a legend's name, a card's title and quiet line, a side panel entry's quiet line, a table's cell, a dropped file's name | lobe-ui's Text cuts with an ellipsis and, given `tooltipWhenOverflow`, wraps the words alone in a tooltip, each watched by a ResizeObserver; elsewhere nothing, or the browser's `title` (a block Segmented's option, a dropped file's name) | wren's tooltip while they are cut, measured as it would open, from the control round them as it takes the keyboard's focus as well as under the pointer, and from a whole card, entry or row, which a link stretched over it covers. Where nothing can hover, words wrap whole but in a control that leads or opens | An observer on every cell of a long table is work for nothing; the keyboard reaches words in a control through the control; the browser's `title` reaches neither the keyboard nor a touch screen |
| D87 | A card's title | One line, cut | Two lines, then cut (D86), as laper's | A name wants more than one line before it is cut |
| D88 | A page's title, a side panel entry's name, a fact's name, a row of a list a field opens, a menu's and a command's | The title and the entry's name on one line, cut; a fact's name wrapped at its spaces, a longer word running past its 160px; a Select's and a DropdownMenu's row cut with an ellipsis, as the line under it | Whole, over as many lines as it takes, a word longer than the line broken; a side panel entry's figure goes under its name before the name has less than five characters' room | A name, or a choice's label, is what a reader looks for, and two cut alike at their start read the same |
| D89 | A table's columns | Laid out from what each page's cells hold, so a page or an order moves them (660 to 688px for a column's edge); an app fixes them with width classes | Laid out by a TableHead's `width` once one is given, the columns given none sharing the rest at eight characters at least, twelve where nothing can hover and a name wraps whole, scrolling below the widths' sum; where none is given, laid out from what it holds, each column keeping eight characters (twelve where nothing can hover), or all it holds where that is less | Paging or sorting moves nothing; a short table of figures still reads at its content's widths |
| D90 | A segmented track narrower than its options | Its options keep their widths and the track runs past what holds it; in a block track each option's share cuts its label | Never wider than what holds it: its options share it, a label longer than its share cut and shown whole on demand (D86), but never below about five characters (`5ic`, or the whole label where shorter); where they do not fit even so, the track scrolls sideways as Tabs' does (D13), each option then whole, cut only where it is wider than the track's row. One line | Nothing runs out of its frame, a track is one line by design, and a label cut to a letter or two names nothing |
| D91 | A section that folds (a Collapsible's, an Accordion's, a collapsible FormGroup's) | Cut off at its edge, open or moving; a Collapsible's and an Accordion's grow by the browser's own easing to their height, where it eases to `auto`, and open at once elsewhere | Grows and shrinks on the height Base UI measures, in every browser; cuts off what it holds only while it moves | A ring, a fill or a shadow in an open section is whole, and every browser opens it alike |
| D92 | The content of a Collapsible's or an Accordion's section as it opens | Rises 6px into place as it fades in | Comes down 6px into place as it fades in, with the edge that uncovers it; it goes back up as it fades out, as the source's | Below its place, it is measured into the section's height, which then grows 6px past it and falls back |
| D93 | Where the pointer finds a ScrollArea's scrollbar | 16px across, centred on the 3px bar, standing 3.5px past the area | 16px across, from the area's edge in over the bar | Nothing stands past the area, so what holds it and cuts off at its edge has nothing hidden to scroll to |
| D94 | A filled Accordion's open section | Its content right under its tile and 24px in, where none of the heading's words stands | 8px under its tile, as far as the tiles stand apart, and starting under the heading's words | Content reads as its own heading's; the product pads it where it uses one |
| D95 | An Accordion's content beside a mark at the words' end | Flush with the list's edge | Under the heading's words | Content starts where its heading's words do |
| D96 | An edged Accordion's open section | Its content 14px over the line under it | 12px, as far as its heading's words stand from the lines | The product pads it 12px, and the section is even |
| D97 | A heading that wraps: an Accordion's, a Collapsible's, a FormGroup's | Its marks and what acts on it centred on all its lines | On the middle of its first line; a Collapsible's triangle after the last word, on that word's line | Each mark stays with the line it belongs to, as a box beside its label does (D76) |
| D98 | A Collapsible's content | Right under its button, at its edge | 8px under it, starting under the button's words | The product sets that gap where it uses one, and content starts where its heading's words do |
| D99 | A FormGroup that folds | Its body comes and goes at once as the fold moves | It fades and moves with the fold, as a Collapsible's section (D92); its heading is drawn out before its words by `--wren-outdent`, as a Collapsible's button is, so its ring stands as far from them | One fold in the style |
| D100 | The name of a Field or a SettingRow | Set on a line height of 1 | On a hint's line height, 1.44, a name of one line trimmed to its words | Its lines stand as far apart as a hint's, and a name of one line is no taller than its words |
| D101 | A Field on its own | 16px over and under it, wherever it stands | Flush; a Form and a FormGroup stand their fields apart (`--wren-field-clear`) | A field is placed by what places it, as any control is |
| D102 | An item of a track under the pointer: a Segmented's option, a tab, a sub-page | Lit by a fill | Only its words darken to the ink; the chosen one keeps its look | On a track a fill and a thumb mark what is chosen, and nothing under the pointer looks chosen |
| D103 | A ToggleGroup's toggle under the pointer | Filled as a toggle that is on | Only its words darken | A fill means on |
| D104 | A filter's button under the pointer | Drawn as when chosen | The second ink on the faintest fill; chosen, the ink on the secondary fill, a step deeper under the pointer | Nothing under the pointer looks chosen |
| D105 | Words beside what is typed: an Input's prefix and suffix, an Autocomplete's suffix, a unit | Kept whole, what is typed squeezed to nothing | One line. What is typed keeps a third of the field, and the words beside it are cut, the longest first, shown whole as the pointer rests on the field or Tab brings the focus in, and cut on a touch screen too (D90) | What is typed is what the field is for |
| D106 | The focus on a field, typed into or opened (Select, Combobox, DatePicker), right or wrong | A field is lit by its edge and a halo; a wrong one keeps its error edge and its halo is the error's faint ground, which does not show; on a filled field and a SearchInput, the caret alone | Every field is lit alike: the brand's edge and a 2px halo; found wrong, the danger edge stays and the halo is danger's colour at 40%, which alone shows the focus; where the system sets the colours, the keyboard's ring | Focus shows on every field and either page, not by the caret alone, and a wrong field still reads as wrong |
| D107 | A FormGroup's command beside a long heading | Beside it, the heading squeezed | Beside the heading while every line of it fits whole there; otherwise under it, at the row's end | The heading's words come first |
| D108 | Descriptions in columns on a narrow screen | As many columns at every width | As many as asked down to 992px, two at most below, one below 576px (the library's own breakpoints); a pair asked to span more than fit spans them all | No value is squeezed to a word a line |
| D109 | The way into a row (RowButton, RowLink) | The tile alone takes the press | The whole row takes it, the tile, and the row's ring on the tile's edge, 4px inside; in a table, the ring round the part of the row in view, over the shade at the frame's sides; a control at the row's end stands over it and keeps its own press | A press anywhere on the row opens it |
| D110 | A table's row while something in it has the keyboard's focus | Not lit | Lit as under the pointer; while its way in has the focus, ringed inside its edge as far across as it shows, over the shade at the frame's sides, the last row at the corners of a card it ends flush | The keyboard shows which row it is in |
| D111 | An empty table narrower than its column names | None | The names scroll sideways by wheel or touch, with no bar and no stop for Tab; the empty line stays in the frame | Nothing is cut mid-letter, and nothing empty takes the focus |
| D112 | A Section's heading | 16px in from its tray | As far in as the card's words, 20px | The title starts where the rows' words do |
| D113 | A code block's copy button and language | The language in a Tag at the foot's corner and the copy button at the head's, over each other in a block of one line | Both in one corner, the language the block's own caption; where the block is too low for both, the language beside the button, centred on it | Nothing in a block is drawn over another |
| D114 | A Drawer's content on a wide screen | Its title 16px inside its 1024px column, its words at the column's edge | Its title, words and foot all 16px inside the column, or 16px from the panel's sides where the screen is narrower | What is in it lines up |
| D115 | A page's header | Its title 8px in, its content 16px | Its title and controls at the start and the end of the content's column, the controls 8px apart and the title's block 16px off them; the controls beside the title while it keeps min(its width, 10rem), under it only past that; its state under the title where the two do not fit, its words cut where narrower (D86) | A header heads its column, its title keeps room to be read and does not read as one more control |
| D116 | A RowList's facts that do not fit | Stacked by the window's small breakpoint | Stacked by the list's own width (376px), each value under its name | A list in a narrow panel on a wide screen stacks too |
| D117 | A tab's or a sub-page's name longer than its track | The tab as wide as its name, past the track's end | Whole wherever the track's row is as wide as it; past that, at most the row's content box, cut and shown whole on demand; brought into view in the row's middle where it is wider than the room between the fades (D13) | Nothing is wider than what it scrolls in, and nothing is cut where it fits |
| D118 | What scrolls sideways in an area (a table, a code block, a row list) | Nothing at its edge says more follows | A 16px shade at each side with more past it, deepening over the first 16px scrolled | Its words could fall anywhere, so a fade could land on blank; a shade reads wherever the edge falls |
| D119 | A place in the sidebar, current or under the pointer | The current place on the tertiary fill (the secondary under the pointer), and a place under the pointer on the same tertiary fill | Under the pointer, the tertiary fill and its ink unchanged; current, the secondary fill, the ink and weight 500, the pointer on it or not | On a dark page a place under the pointer read as a second current one |
| D120 | What a Section holds while it is read again | None | Faded to 60% until the new answer comes, as a list is while it is searched, 120ms late and over 300ms, and back at once | What is shown is seen to be on its way out, and a quick answer does not flicker |
| D121 | A Table at the foot of a Section's card | A rule under the last row, along the card's edge | None there | The two read as one line drawn twice; between a frame's rows a rule parts them, and none is drawn at its ends (the contract's Frames) |
| D122 | A Table's foot in a Section's card | The page's steps end at the table's side, 16px under it, with nothing after them | 16px in, as the cells are, and 16px over the card's foot | At the card's edges the last step touched them |
