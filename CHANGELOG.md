# Changelog

What each release gives an app, and what the app changes to take it. An app takes a release by
naming its tag in `components.json` and installing again:

```sh
MAGPIE_TOKEN=$(gh auth token) bunx shadcn add @magpie-laper/all --overwrite
```

## 0.10.1 — 2026-12-29

In `laper`, folding the sidebar can move a page's column as a whole once it has reached its
full width. The panel clips its corners once, so a page with charts and other layers has less
to redraw as the panel changes width. A narrower column still fits the room it has, and a
form's pinned footer still spans the panel.

A drawing can give `usePointerReadout` a predicate to drop a point that is gone. In `laper`,
a Readout can locate its mark again on resize with an anchor function, and keeps its last
words for the fade when given only `open={false}`. `useReducedMotion` follows the preference
as it changes. Apps need no changes.

## 0.10.0 — 2026-12-22

A fourth style, `cromma`, copies CrommaCode's desktop app, version 1.0.59 (`docs/cromma.md`): every
component of the contract, in its neutral greys, its lit keys and its squircles, light and dark.
Beyond the contract it has CrommaCode's own pieces: the pill key of a pane's head, the quiet
Select of its composer, its board's chips and the torn `Ticket` a session is listed on. An app
installs it as it does any style, from `public/r/cromma/`, and names it on its root
(`data-style="cromma"`); `docs/contract.md` says what it does of its own within the contract.

What an installed app meets: at rest nothing changes in how `laper`, `laper2` and `wren` are drawn.
A row that scrolls to keep its chosen item in view, a Page's sub-pages or a Segmented's options,
now does so in the frame its width changes in: as a sidebar opened beside it, the item ran past the
row's end and came back.

## 0.9.0 — 2026-12-21

A table leaves its secondary columns out wherever it has no room for all its columns, and nowhere
else: one that shows every column never scrolls, whatever widths it is given. A column that takes
what the others leave can say the least it keeps.

What an installed app meets, and what it changes for it:

- `TableHead` takes `least`, a length, on a column given no `width`: the least room the column
  keeps for what its cells hold, where that is more than the eight characters a column keeps
  unasked (a rank before a name, a line under it). Where the table has no room for it, it leaves
  its secondary columns out, and scrolls once it has none to leave. An app that gave such a
  name a `width` to keep it readable, and so stopped it from filling a wide table, gives it
  `least` instead.

- A `secondary` column is left out where the table has no room for all its columns at the widths
  given them, as the table finds by measuring itself, where it was left out below 32rem whatever
  the columns took. A table whose columns need more than 32rem showed them all from there and
  scrolled until it had the room: it now shows the ones it cannot be read without until it has
  room for all. One whose columns fit a narrower table shows them there. An app's widths no
  longer have to leave the name its room in 32rem, and it changes nothing.
- A column given a share of the table (`40%`) keeps that share before a secondary column is
  shown beside it, where the browser took the room for the others out of it.
- The mark says a table would sooner lose the column than scroll. A table read across all its
  columns, wider than any window (a figure for each of many things), marks none of them, and
  scrolls: one marked there is now left out wherever the table scrolls, where it was only below
  32rem.
- A table lends its width to a box sized by what it holds again: an app that gave a Popover a
  width for the sake of the table in it takes that away.
- A page drawn on the server shows every column until it is live in the browser, where the table
  first measures itself.

## 0.8.0 — 2026-12-21

A table says which of its columns the rows can be read without, and leaves them out itself where
it is narrow, so the last one shown still ends in line with the card.

What an installed app meets, and what it changes for it:

- A `TableHead` and a `TableCell` take `secondary`, in place of `className`: a table narrower than
  32rem leaves the column out. An app that hid a column by a class (`@max-lg:hidden`) gives its
  head and its cells `secondary` instead. By a class, the cell at the row's end was still the
  hidden one, so the column shown last stood nearer the card's edge than its header does. The
  table measures itself, 32rem of its own width whatever holds it, so it lends no width to a box
  sized by what it holds: a table alone in a wren Popover is given one by the app.
- A laper table directly in a frame of rows stands its outer columns as far in as the card's
  rows by itself, where the Section used to reach into it: a Table in a box of the app's own
  inside a Section's card keeps 12px at its sides, as laper2's does.
- Rows put in another order stay in sight: a laper2 table's rows, and laper's Cards and
  PaneItems, rise as they arrive and not again as they are sorted.
- A laper2 Section's `figure` stands 20px in from the card's edges, in line with a row's words
  and with the head of a Section inside it, where it stood 16px in.
- A laper2 Checkbox with words, in a card's row or a table's cell, takes the room of its words
  alone: the 4px its ring stands clear by hangs out of it, so its words are level with a fact's
  name, where they stood 4px lower, and end where the row's other values do.
- laper's skeleton of a table draws no rule under its last row, and the ring of a column's name
  that sorts stands clear of the name.
- A laper2 column is as wide as its `width` says, its cells' padding and all, as in the other
  styles, where it was 24px wider, or more at the table's sides: an app that counted on that
  gives more. The name of a column of figures ends where they do, its arrow before it.
- A table's `foot` in a Section's card is as far in as its columns: 24px in laper, where it was
  12px, and 16px in wren, where it touched the card's edges. laper draws its line and its room
  itself, so a total given as words stands as a Pagination does, whose steps end the row on a
  line of their own too. A `foot` that shows nothing (`false`) draws no empty band.
- A laper2 Skeleton shows on a plaque's darker foot, and the ring of a Checkbox with words
  stands clear of the box.

## 0.7.0 — 2026-12-21

A Section sees to what an app used to wrap its content for: what it holds fades while it is read
again, and the card keeps its height across a switch, with nothing put between the card and what
stands in it. Every mark of focus is whole at a card's rounded corners, which `bun run geometry`
now measures.

What an installed app meets, and what it changes for it:

- `Section` takes `refreshing`, while what it holds is read again: that stays, in use, faded to
  60% after a beat, and the card says it is busy. It takes `view`, which names what a switch has
  it show: across a change of it the card stays as tall as it was, until the room that leaves is
  out of view. An app that put a box of its own round a Section's content for either (a
  `useSteadyHeight` ref, a utility that fades) takes the box away and passes these: a row takes
  the card's corners only where it stands directly in the card, so in a box of the app's the
  last row's ring was cut off at them.
- `useSteadyHeight` is what components are made of, no longer listed among what an app calls. It
  works as it did.
- A Section's card holds what it is given in one element more, which carries `data-frame` in the
  card's stead.
- A table at the head of a card rings what scrolls it, and in laper2 and wren an outer column's
  name that sorts, at the card's corners, where they were cut off. A laper2 `Page`'s and
  `SplitPage`'s body is ringed at its card's bottom corners too.
- What a Section inside another frame holds takes the frame's corners where the Section ends it.
  A wren table's last row has no rule at the foot of a card, where it ran along the card's edge.
- What the keyboard scrolls by itself, a wren `CopyField`'s long value and a laper2 `SplitPage`'s
  stacked cards, is ringed as the style rings everything, where the browser drew its own.
- A `TableSkeleton` is the table itself, with no box round it. In a laper2 Section's card its
  columns start where those of the table to come do, where they stood 8px nearer the edges and
  moved as the rows arrived; laper's, wider than its frame, is no stop for the keyboard.
- The shade at the sides of a laper table wider than its card fills the card's bottom corners,
  where it left a sliver bare.
- The installed files type-check beside the types of a Cloudflare Worker
  (`@cloudflare/workers-types`), which hide an element's own `append`. An app that declared it
  again for Magpie's sake deletes that.

## 0.6.0 — 2026-12-15

Every component looks right where it is used, with nothing added round it: each wren element is
drawn by one sheet, its parts beneath its components, held by a check the build runs; spacing,
alignment and what scrolls are the components' own; hover never looks chosen; and the workbench
is checked in both schemes for words out of their box, neighbours over each other and rows
squashed in place of scrolling, with a report of how every page changed for a reader to look
over.

A third style, `laper2`, copies Laper's logged-in app as it has looked since its redesign of
late 2026 (`docs/laper2.md`): every component of the contract, and what `laper` offers beyond it
wherever the redesigned Laper still has it. An app installs it as it does any style, from
`public/r/laper2/`, and names it on its root (`data-style="laper2"`). `laper` stays the Laper
of before the redesign; an app drawn by it keeps its look, and moves when it chooses.

What an installed app meets, and what it changes for it:

- A size an app passes in `className` wins over a laper component's own, whatever order the
  sheet is written in. Before, a laper `Input`, `Select` trigger, `Textarea`, `CopyField`,
  `Avatar`, `Meter`, `ScrollArea` and others kept their own width or height whatever the class
  said: `<Input className="w-48" />` was as wide as its place. A class an app passed and saw no
  effect from now takes effect.
- An app that installs over 0.5.0 deletes the wren sheets that moved from
  `styles/wren/components/` to `styles/wren/parts/` (`button`, `choice`, `clear-button`,
  `field`, `input`, `listbox`, `menu`, `overlay`, `progress`, `resize-edge`, `ruled-row`,
  `scroll-area`) and `components/copy-button.css`, which its lock test names. wren's class
  names are its own: an app's sheet names none of them, nor its code the constants that held
  them (`TABS_LIST` and `TAB`, gone from `tabs.tsx`), the hook that places a track's thumb
  (`useThumb`, now in `track.tsx`), or a resized panel's bounds (`PanelBounds` and
  `widthWithin`, now in the contract's `resize-edge.ts`).
- A `SplitPage` stands in an `AppShell` as its page, and lays out its panels by the room it is
  given rather than by the window: laper's stand side by side once the AppShell's frame is
  1024px wide, as Laper's do once its window is (in an app the frame is the window), and wren's
  stack where the page is under 620px, where they went by a 992px window. A split page in a
  narrow frame on a wide window stacks, where its main panel was squeezed to a few pixels. A
  panel's header keeps its title first, its actions beside it while they fit and under it past
  that.
- A `Segmented` never cuts a label below about five characters: past that its track scrolls
  sideways, as `Tabs`' does, each option then whole. No tab, sub-page link or toggle is wider
  than its row: one that is is cut and shown whole on demand. The chosen one is brought into
  view by scrolling the row alone, and the one the keyboard reaches by scrolling the row and the
  page to it, in the row's middle where wider than the room between its fades; while the
  keyboard is in the row it does not fade. A shared row carries `data-overflows` while it
  scrolls.
- A row of items that scrolls sideways (a track, a `ToggleGroup` wider than its place) fades at
  an end with more past it. A `ScrollArea` scrolling across (a table wider than its frame, a
  code block) casts a shade at each side with more past it instead, and brings the focus into
  view clear of it; `fade` now concerns scrolling down alone.
- A table's column keeps eight characters, or twelve where nothing can hover (all it holds where
  that is less), before the table scrolls, whether the table is laid out by its columns' widths
  or from what it holds. It kept five, and only where widths were set, so a table given none let
  a column, and a field in it, go narrower than a word. On a touch screen a table's words wrap
  at their spaces, and the table scrolls before a column breaks a word.
- A row opened by a `RowButton` or a `RowLink` is ringed while its way in has the keyboard, at
  the row's corners: a list's first and last row, or a table's last, at the corners of a card it
  stands flush in, square elsewhere. A table's row wider than its frame is ringed as far as it
  shows, all four sides in sight and over the shade at the frame's sides.
- A laper `SplitPage`'s side panel stands its header with its entries, 12px in beside the main
  panel; under it, its words line up with the page's gutter.
- A `SearchInput` given no width is as wide as its place in every style, and keeps its width as
  the focus comes and goes and as its end changes; wren's counts as 240px where its place is as
  wide as what it holds.
- A field's placeholder is drawn by the field and cut with an ellipsis wherever the caret is, in
  every style; the input keeps its `placeholder`, so a test that finds it by its placeholder
  still does.
- The tooltip of cut words stands over the first of them that shows, not at the middle of the
  row or card it opens from, and clear of that row, field or card, so it covers neither its
  edge nor its ring.
- laper's `Radio` and `Checkbox` cards laid in a row are each as wide as their words, sharing
  what is left, rather than one width each; a label breaks a word only where the word is wider
  than its card.
- laper's `Statistic` takes `align` (`start`, `end`), as Laper sets the last two of four at
  their columns' ends while the grid's figures share one line. wren's `IconButton` takes `lit`,
  drawn on as a pressed toggle is without being one, and `glass`, on a blur of what runs on
  under it; its `CopyButton` takes `glass`.
- A laper `Tag` no longer pulls itself 2px into the line over and under it, so the gaps an app
  sets between tags hold. A link that is all of a laper `Truncate`'s words is cut in itself,
  its ellipsis in the link's colour.
- A laper sidebar's place under the pointer is lit a step off the sidebar, never as the current
  page is filled, and the current page's word is medium and its icon in ink; in the narrow
  menu the current page takes the accent, as in the column. The search at the top of its
  column shows in dark. A wren sidebar's place under the pointer stands on the faintest fill,
  and the current one on the next, its word in medium weight.
- A wren `Field` on its own stands flush, as any control does: a Form and a FormGroup stand
  their fields apart. An app that stacked bare Fields in a column of its own sets the gap it
  wants between them.
- wren's fields show the keyboard's focus on a dark page, and a `SearchInput` in both schemes;
  a `Select`, a `Combobox` and a `DatePicker` show it as a typed field does, by the brand's edge
  and halo rather than a ring, and a field found wrong keeps its red edge with a red halo.
  A `Field` laid out in a row stands its control in a column a third of the row wide, never
  under 240px, so fields one under another line up; below 576px its label stands over it.
  Words beside what is typed (an Input's prefix and suffix, an Autocomplete's suffix) are cut,
  the longest first, so what is typed keeps a third of the field; they no longer wrap.
- wren's filled `Accordion`, its `Collapsible` and its `FormGroup` stand their content under
  their headings' words, with even room over and under; their marks and actions stand on a
  heading's first line, and an Accordion's end marks in one column whether a section has an
  action or not.
- Hover on a filter, a track's item, a toggle and an `IconButton` or a toolbar's button no
  longer looks chosen: a bare icon stands on the faintest fill under the pointer, a step short
  of a pressed one's.
- Escape closes a Dialog, a Sheet, a Drawer, a Popover and a Menu with the focus on a disabled
  control in it too (a form's Save that is not ready). Before, it stayed open until the focus
  moved.
- wren's sidebar folds and opens as one motion: the card's inset from it, the room the page's
  header makes for the button opening it, and that button's coming in move with its width, where
  before they stepped as the fold began, the title jumping and sliding back.
- laper's sidebar folds and opens as one motion: each icon, the search, the fold button and the
  account's avatar go straight from where they stand open to where they stand folded, and the
  words, the logo and the account card's face fade as the column cuts them off. Before, they
  took their folded places as the fold began and slid back, as Laper's own do (D133).

## 0.5.0 — 2026-12-04

Every state stays steady under the hand and in view: input-method composition, focus return and
scrolling, rings, loading boxes, hook identity, single frames, equal-column statistics, cut
lines shown whole on demand, fixed table columns, and a browser geometry check over every page
of the workbench.

What an installed app meets, and what it changes for it:

- `usePagedRows` takes the list it pages as the option `key`, as `useDraft` takes its record:
  `usePagedRows(rows, 10, { key: search })`. Another `key` (a search, a filter, an order)
  opens on the first page. The same list grown or shrunk keeps its page, the last there is once
  rows are taken from it, where a change in the number of rows went back to the first.
- `useDraft` takes the record it is a draft of as the option `key`,
  `useDraft(initial, { key: id })`: given another, the draft starts again from `initial`, with
  nothing under way, and an action still running for the last record changes nothing of the
  next's. Once an action has succeeded and `leave` has followed it, the form is no longer held
  as under way: it admits nothing more and Save is not ready until the draft changes, so
  nothing runs twice while its dialog closes, and a draft that outlives its dialog saves again
  once it is edited.
- `useTypedSearch` returns `failure` while what is asked could not be answered, as a Section's
  `failure` takes it (`<Section failure={search.failure}>`), and `found` is then `undefined`,
  never what an earlier question found.
- `useSteadyHeight` returns a callback ref, no longer a ref object: it goes on the element as
  before, `ref={steady}`, with no `current` to read, and watches whichever element it is put
  on, so a part drawn only once it has rows is held too.
- A `Dialog` takes the focus itself as it opens, as a `Sheet` and a `Drawer` do, and no longer
  gives it to its first field; a field the app gives `autoFocus` still takes it.
- The narrow window's panel of the `Sidebar` opens only where the window matches its style's
  narrow query, asked through `matchMedia`, and a window made wide closes it. A test that opens
  it in jsdom, which has no `matchMedia`, stubs one that matches.
- A page's shortcut (`useShortcut`, `useCommandShortcut`) is not heard while a modal is open
  over the page. `useCommandShortcut` opens the palette: its function is called to open it,
  and the palette, open, closes on the same keys itself.
- `overlayParts` and `dismissibleParts`, for an app that draws an overlay of its own on Base
  UI, are hooks, `useOverlayParts` and `useDismissibleParts`, and return `popup` for the Popup
  part, which gives the focus back as it closes.
- `./contract/typing` and `./contract/focus` are installed with what uses them: `composing`
  and `useCommittedText` for a field of the app's own typed through an input method, and
  `useHandFocus` and `focusIntoView` for a control that leaves the page while it holds the
  focus and a row that scrolls.
- Under reduced motion nothing on the page transitions, the app's own elements with the
  rest, where each transition took 0.01ms: what a transition would lead to is there at once,
  and no transition event is sent, so a `transitionend` listener of the app's is not called.
  What waits for a change to be over acts on the change itself, or, on a Base UI part of the
  app's own, on its `onOpenChangeComplete`, called with or without motion. An animation still
  ends at once, with its `animationend`.
- A laper `ScrollArea` holds what it is given in Base UI's `ScrollArea.Content`, as a wren one
  does: as what it holds grows past it or shrinks back within it, the keyboard reaches it or
  passes it over, where it kept to how it first was. Scrolling down, that content is at least
  as tall as the area, so what the app puts in it fills it with `min-h-full`.
- A wren `Collapsible` and an `Accordion`'s section grow open and shrink shut in every
  browser, where outside Chromium they opened at once. They and a collapsible `FormGroup` cut
  off what they hold only while they move: open, a ring, a fill or a shadow in them is whole,
  and what is wider than the section stands out of it.
- No component is held wider than its place by what it holds: a wren `Status` wraps words
  longer than its room, its mark on their first line; a laper `Radio` or `Checkbox` drawn as a
  card cuts them short in a grid's track or a row too; and a laper `ToggleGroup` with more
  toggles than its room scrolls them there.
- A `DatePicker` shows every month in six weeks in every style, the days either side filling
  them, where `laper`'s was as many weeks tall as the month. `weeksOf` and `useCalendar` no
  longer take `fixed`. A press on one of those days chooses it, where the page turned to its
  month under the pointer as the press began, and the press was lost.
- `laper`'s `CommandPalette` hangs from near the top of the window, where it stood in its
  middle: its top is where the middle put it at its tallest (134px of a 900px window), and its
  field stays there as what it finds grows and shrinks. Its card is as tall as what it holds,
  its list at most 60% of the window, as Laper's.
- `laper`'s `PasswordInput` is drawn as its `Input`, 36px on 12px corners, its text regular,
  where it was Laper's sign-in field, 48px (44px on a wide screen) on 24px corners. A sign-in
  page drawn with it shows an ordinary field.
- `laper`'s busy `Button` with an icon keeps its size at `lg` below 1280px, its arc drawn at
  the icon's 16px on Laper's 2px stroke. A busy `IconButton` keeps its size on a phone, where
  laper's type is 15px and its icons with it: its arc is drawn in the icon's slot, as a
  `Button`'s is, where it stood at the icon's desktop size and grew the button up to 1px.
- A `Tooltip` opens as the pointer rests on what it describes, or as the keys move the focus
  there (Tab, or the arrows in a toolbar or a group), and no longer on a focus given to it any
  other way: back as a menu, a dialog or a confirm closes, as the window returns, or by a
  script. A test that focuses an element with `focus()` and waits for its tooltip moves the
  focus by the keys instead (`user.tab()`), or rests the pointer on it. An app that draws a
  tooltip of its own on Base UI takes the same from `useTooltipParts` in
  `./contract/tooltip`.
- A `ContextMenu` opens on Shift+F10 or the ContextMenu key with the focus in its area, in
  every browser, under what has the focus, its first row lit, and gives the focus back as it
  closes; a field in the area keeps both keys. A right click or a long press in a popup opened
  from within the area (a row's own Menu) no longer opens it over that popup. An app's own Base
  UI context menu takes the same from `useContextMenuParts` in `./contract/context-menu`. A
  context menu is a shortcut: every action in it is also on a control in view, as a Menu behind
  a "more" IconButton on the row or the card, which the app lays out.
- One frame round what is held (`docs/contract.md`, Frames). A Section's card, a Card and a
  Table's rows mark what they hold as framed, and what would draw a frame of its own inside one
  draws none, with nothing passed: an `Alert` there is a band, its edge gone, running to a
  card's sides among its rows; a `Section` in a Section is a titled group, its tray and card
  gone; laper's option card (a `Checkbox` or `Radio` with words) in a row or a table's cell is
  the plain mark before its words; wren's boxed `Descriptions` lose their edge and its
  `CodeBlock` its edge, rounded concentric with the frame. What stands directly in a frame of
  rows is one of its rows, ruled from the one before it in the style's rule, so an app's own
  row laid in a Section's card beside a band, a titled group or a RowList is ruled as they are,
  with nothing passed: one that drew a rule of its own there lets it go. A Dialog's, Sheet's
  and Drawer's body and every popup stay open ground. An app's own surface marks what it holds
  the same way, `<div {...frame('inset')}>` from `./contract/frame`, setting `--frame-inset` to
  its padding; an app's own box (an image, a chart's area) takes `rounded-(--box-radius)` to be
  rounded as the style's are, concentric inside a frame.
- A `Section` inside another is titled a level below it, an `h3` in an `h2` Section and so on
  down to `h6`, and one in the body of a Dialog, a Sheet or a Drawer is an `h2` again, with
  nothing passed. A test that finds a nested Section's title as `level: 2` finds it at its own
  level.
- `StatisticGrid` lays Statistics side by side, a list of them on columns all as wide, so a
  figure arriving or changing moves none beside it: an app's own row of them (a flex row, a
  fixed grid) becomes `<StatisticGrid aria-label="…">`. A Statistic still loading holds a place
  six of its figure's characters wide, whatever its size, and the room its change and hint
  will take. The contract's `statistic.ts` is `statistic.tsx`, which holds the grid's list: an
  app that installs over an earlier release deletes its `statistic.ts`, which its lock test
  names.
- `Truncate` cuts words that run past their line, or `lines`, and shows them whole in the
  style's tooltip while they are cut, under the pointer and as a control round them takes the
  keyboard's focus. Where nothing can hover, its words wrap whole, but in a control that leads
  somewhere or opens something (a place, a Select's trigger), which keeps its line; a column's
  sort, a legend's toggle and a laper CopyField grow a line for theirs. The style's own dense
  lines use it: a place in the sidebar, the account, the choice in a Select's, a Combobox's, a
  DatePicker's and a pill's trigger, a segment, a legend's name, a card's title and quiet
  line, a side panel entry's quiet line, a DropZone's file. A cell of words alone is drawn as
  one; an app puts its own words in one where it sets them beside another mark in a cell, the
  two in a row of the app's
  (`<span className="flex min-w-0 items-center gap-2"><Truncate>{name}</Truncate><Tag>Beta</Tag></span>`).
  No style gives cut words a native `title` any longer: a wren Segmented's block options and
  DropZone's file name and a laper CopyField show theirs in the tooltip.
- Names, titles and labels wrap where they were cut: a page's and a split page's panel's
  title, a laper Checkbox's and Radio's label, a side panel entry's name (which keeps five
  characters' room, its figure going under it in wren), a fact's name in a RowList, the name
  heading laper's account menu, and the rows a Select, a Combobox, an Autocomplete, a Menu and
  the CommandPalette list, each with the line under it. wren's account menu opens under who is
  signed in, their name and line whole, as LobeHub's user panel does. A wren Card's title
  takes two lines before it is cut, as laper's does. A Segmented track is never wider than
  what holds it, and stays one line: its labels are the app's to keep short.
- `TableHead` takes `width`, a length or a percentage (`'11rem'`, `'22%'`), in place of a
  width class: given one, the table keeps its columns' widths whatever a page or an order
  holds, the columns given none share the rest at five characters at least, and below the
  widths' sum the table scrolls sideways. A table that pages or sorts gives its secondary
  columns their widths and leaves its name's to fill. A column's width class becomes its head's
  `width`. `TableHead` and `TableCell` keep `className` only for where the column stands, as
  any component's: left out where the frame is narrow (`@max-lg:hidden`), on its head and each
  of its cells. A cell's padding, alignment, ink and wrapping are the style's (a column of
  figures is `numeric`), so classes that set them go; a tone an app gives what it puts in a
  cell is its own. `Table` and `TableSkeleton` no longer take `className`: a table's least
  width goes, as a table given no widths is laid out from its cells, which keep to one line,
  and never squeezes them, and one given widths scrolls below their sum.

## 0.4.0 — 2026-12-01

Magpie holds more than one style, and a contract they all keep (`docs/contract.md`): an app
written against it is drawn by whichever style it installs. `laper` is joined by `wren`, which
draws every component of the contract, and an app that installs both can let its viewer choose
between them as it runs.

The shared hooks use React 19.2 APIs. Apps need React and React DOM 19.2 or later in the 19.x series.

Every app changes where it installs from and where the files land:

- Each style is a registry of its own, named for it. In `components.json` the registry is
  `@magpie-laper` and its address gains the style, `…/public/r/laper/{name}.json`; everything
  is `@magpie-laper/all`, no longer `@magpie/laper`.
- The app's root names its style, `<html data-style="laper">`: the style's sheets set their
  tokens on that root and apply their base rules under it, and draw nothing outside it.
- The primitives land in `src/components/ui/laper/`, the stylesheets in `src/styles/laper/`,
  and the lock in `src/components/ui/laper/magpie-lock.ts`, which names its release
  (`VERSION`); the lock's test fails where the styles installed are of different releases.
  Before installing, an app removes what 0.3.0 installed: `src/styles/`, and every file in
  `src/components/ui/` but an `index.ts` of its own.
- An app keeps `src/components/ui/index.ts`, the list of what it uses, each from the style's
  folder (`export { Button } from './laper/button'`), and its pages import from it, no longer
  from a primitive's file. It is the one module that names the style.
- The app's stylesheet imports two sheets, which the install adds: the contract's role names,
  `./styles/contract/roles.css`, then the style's, `./styles/laper/index.css`. An app removes
  the typefaces' and the stylesheets' `@import` lines it had.
- `labels`, `labels-zh` and `explain` are the contract's, in `src/components/ui/contract/`:
  `./contract/labels-zh` in an app's `index.ts`.
- A style's typefaces and the lock's Node types are installed within the major Magpie is
  tested on, as every other package is.

And its pages change where what they use did:

- No primitive names a router, and the install brings none: what takes the viewer elsewhere is
  an `<a>`, or the app's link drawn in its place through `render`. `ButtonLink`:
  `<ButtonLink to="/reports">` becomes `<ButtonLink render={<Link to="/reports" />}>`, checked
  against the app's routes as before.
- A loading `Button` says so in its name, for a screen reader: "Save in progress".
- `TextInput` is `Input`, Base UI's name for it, and takes what Base UI's Input takes.
- `Button` takes what Base UI's Button takes but `render`, `nativeButton` and
  `focusableWhenDisabled`. `className` is a string, for placing it; `style` is not taken.
- `Segmented`: `fullWidth` is `block`; an option's `icon` is a node (`icon: <ListIcon />`), no
  longer a component; an option can be `disabled`. `SegmentedOption` is the contract's,
  `./contract/segmented`.
- `Avatar` takes a `name`, from which its style draws it, the same name always the same;
  `children`, where an app draws something else in its place, are optional. `laper`'s
  `size="card"` is `size="md"`, the size it has unless given, and it keeps its size as the
  sidebar folds: only the sidebar's account card grows.
- `Field` takes nodes for `label`, `hint` and `error`, and Base UI's field's own props (`name`,
  `disabled`, `validate`, `validationMode`). An `error` of `false` or `''` is no error. The hint
  stands under the label and stays while there is an error, which is said under the control,
  whatever found it: the app's `error`, `validate`, the browser's checks or the form's errors.
  `FieldLabel` comes from `./contract/field`.
- `Tooltip` opens on any of the four sides.
- `useToast` is the contract's: `export { useToast } from './contract/toast'` in an app's
  `index.ts`. `tone: 'ok'` is `tone: 'success'`, still what a toast is unless told. A `danger`
  toast is told to a screen reader at once, as an alert.
- `MenuItem`'s `danger` is `variant="danger"`. `MenuLink` takes an `href`, or the app's link
  through `render`, `<MenuLink render={<Link to="/account" />}>`. `Menu` takes `align`, `open`
  and `onOpenChange`, and opens on any of the four sides.
- `ConfirmDialog` no longer closes itself when its action is pressed: the app closes it in
  `onConfirm`, or holds it `busy` while the work runs. Escape answers it as Cancel, unless it
  is busy. Its action is `primary` unless it is given `variant="danger"`. `ConfirmButton` does
  both, as before.
- `DialogFooter` is the contract's, a dialog's foot holding the caller's own Buttons. The foot
  of a draft's form, `<DialogFooter form={draft}>`, is `DialogFormFooter`. `Dialog` takes
  `disablePointerDismissal`.
- `Popover` opens from the button it is given as `trigger`, and its `aria-label` names the
  popover: `<Popover aria-label="Span" label={shown}>` becomes `<Popover aria-label="Span"
  trigger={<PopoverPill aria-label="Span" label={shown} />}>`. It takes `side` and `align`;
  given no `align`, it lines up as its style's original does, `laper`'s at the trigger's end.
- `Select` also takes `placeholder`, a form's `name`, `size` (`sm`, `md`), `className`, and
  `disabled` on an option. It accepts numeric and string options and reports their original
  values. Pagination uses numeric options for both default and custom page sizes.
- `TableHead` and `TableCell` start at their column's near side unless given `numeric`, which
  sets a column of figures at its far side in digits of one width: `numeric` goes on the head
  and on every cell of such a column, and a `text-left` an app passed is removed. A column
  that sets no inset is inset as the first, the last or one between is. `TableHead` takes
  `sort` and `onSort`. `Table` takes `aria-label` or `aria-labelledby`.
- `Table` shows every row it is given. A table that paged itself past 10 rows is paged by its
  owner: `const { rows, pagination } = usePagedRows(all, 10)` (`./contract/pagination`), the
  table given `rows` and `foot={<Pagination {...pagination} />}`. `TableSkeleton` takes no
  `empty`: an app that gave one shows its `Table`'s `empty` once it knows no rows are coming.
- `Pagination` offers the choice of a page's size only where it is given `onPageSizeChange`,
  and takes `pageSizes`, `aria-label` and `className`. A callback limited to custom sizes takes an explicit
  `pageSizes` list. `PAGE_SIZES` and `PageSize` are the contract's, `./contract/pagination`. A list of one page shows only its count.
- `PaginationLinks` is in `pagination-links`, no longer in `pagination`. It takes `href(page)`
  or `render(page)` and no longer steps through the router itself. A step with nowhere to go
  is a link with `aria-disabled`.
- `ScrollArea` takes `orientation` (`vertical`, `horizontal`: the `Orientation` of
  `placement`, as Separator and Legend take it) where it took `axis` (`y`, `x`). `page` is
  gone; given `scrollRestoration`, the area takes a name of its own, so a router that restores
  scroll opens it at its start. A Page's content, a SplitPage's panels and the palette's
  results scroll under such a name. A `ScrollArea` that scrolls shows the focus ring when the
  keyboard reaches it.
- `ToolbarButton` takes its icon as `icon`, no longer as `children`. A `Toolbar` is one stop
  for Tab, and the arrow keys move between its buttons.
- `Tag` is in `tag`, no longer in `indicator`, and takes a `tone` and an `icon`. `Dot` is
  `Status`, in `status`: `<Dot tone="ok" />` is `<Status tone="success">Sent</Status>`, or
  `<Status tone="success" aria-label="Sent" />` for the mark alone. The tones are the
  contract's: `ok` is `success`, `warn` is `warning`.
- `Meter` draws its bar itself: `<Meter usedPct={82}><MeterBar /></Meter>` is
  `<Meter value={82} />`, which also takes `min`, `max`, `size` and a `tone` (`success`,
  `warning`, `danger`, no longer `ok`, `warn`). It is in a tone only when given one: a meter of
  what is used, amber near its limit and red at it, says so,
  `<Meter value={82} tone={usageTone(82)} />` (`usageTone` from `./contract/meter`), and
  `floor` is gone. `MeterBarSkeleton` is `MeterSkeleton`.
- `Spinner` takes `size` as `sm`, `md` or `lg`, as well as in pixels, and is said to a screen
  reader where it is given an `aria-label`.
- An app's frame is the contract's (`docs/contract.md`, What an app does): the frame it wrote
  round its routes (the `h-dvh` row, the column padded round the page, its `<main>`) is
  `<AppShell sidebar={<Sidebar …>…</Sidebar>}>`, and the hand-written phone menu is gone: the
  `Sidebar` draws the narrow window's bar and the panel it opens, from the same places, and a
  choice in the account's menu closes that panel. `mobile-nav` is removed with every part of
  it (`MobileBar`, `BarButton`, `MobileNav` and the rest), and the name `Drawer` is the
  contract's panel from the bottom; the panel from the side is `Sheet`. `SIDEBAR_SCRIPT` is
  the contract's, `./contract/sidebar`, its key and attribute unchanged.
  - `Sidebar`: what was `actions` (rows kept apart from the places) is `foot`, and what was
    `foot` (the account) is `account`.
  - `NavLink` names no router: `<NavLink to="/" exact>` is
    `<NavLink render={<Link to="/" activeOptions={{ exact: true }} />}>`, and `search` goes on
    the `Link`. The page one is on is the one marked `aria-current="page"`, as a router's link
    marks it, or `current` on a plain `<a>`.
  - `AccountCard` is `SidebarAccount`, which opens the account's menu itself:
    `<Menu trigger={<AccountCard name avatar />}>…</Menu>` is
    `<SidebarAccount name avatar>…rows…</SidebarAccount>`, and takes a `detail`, a quiet line
    under the name. `SearchButton` is `SidebarSearch`.
  - `Page`: `tag` is `status`, and `subpages` are links,
    `subpages={<PageLink render={<Link to="/sources" />}>Sources</PageLink>}`.
  - `Section`: `action` is `actions`, `tone="danger"` is `variant="danger"`
    (`SectionVariant`), as Button takes it, and `Retry` is the contract's,
    `./contract/section`. A Section with a title is a region named by it.
- `SplitPage` and `PanelEmpty` are the contract's, in `split-page`, no longer in `page`; their
  props are unchanged, and each panel is a region named by its title. A side panel's width,
  where a style lets it be dragged, is kept (`useSidePanelWidth`, `setSidePanelWidth`).
- `Paper`, `PaperGrid` and `PaperSkeleton` are the contract's `Card`, `CardGrid` and
  `CardSkeleton`, in `card`; the `paper` file is gone. `PaneList` and `PaneItem` are the
  contract's. `PaperUnavailable` and `PaneUnavailable` are gone: a Card or a PaneItem takes
  `unavailable={{ reason, action }}`, where `reason` was `status`. A CardGrid is a list, as a
  PaneList is (`<ul>`, each taking `aria-label`), and a PaneItem's title is an `h3`, as a
  Card's is. `PaneItem` takes an `avatar` before its title, and `laper`'s a `rank`.
- `Row`, `Card`, `CardSkeleton` and `PaneItem` take no `index`: a list's rows are there at
  once, and where a style's cards arrive in turn, their grid or list counts them itself.
- `IconButton` and `IconButtonLink` are new, in `icon-button`: a control shown as an icon
  alone, its `label` its name and its tooltip, with a Button's states (`loading`, disabled) and
  `pressed` for a toggle. `laper`'s `ToolbarButton` is drawn as one.
- `Tooltip`, `IconButton`, `IconButtonLink` and `ToolbarButton` take `keys`, the shortcut
  that does what the element does (`keys={['mod', 'K']}`), which the element says to a screen
  reader. `laper`'s tooltips show no keys, as Laper's do not.
- `Kbd` is the contract's, in `kbd`, no longer in `indicator`, and is read out ("Ctrl+K"). Its
  keys are named as `KeyboardEvent.key` names them: `'Escape'` and `'ArrowUp'` where an app
  wrote `'Esc'` and `'↑'`. `pressedKeys` and `useShortcut`, which calls a function on a
  shortcut pressed anywhere, come from `./contract/kbd`.
- `CommandPalette` and `useCommandShortcut` are the contract's, in `command`. A result's `link`
  is an `href`, or the router's link drawn through `render`; a result takes an `icon`, and its
  `description` is a string or absent, not `null`. The shortcut is Cmd+K on an Apple keyboard
  and Ctrl+K elsewhere (`SEARCH_KEYS`).
- `SearchInput` is the contract's: its `placeholder` may be left out, and it takes `className`
  for its width, in place of the box an app wrapped it in. Its clear button is passed by Tab
  and leaves the focus in the field.
- `SettingRow` and `FieldGroup` are the contract's, in `setting-row`, no longer in `field`.
  `label` and `hint` take any node; `missing` is what is said under a required control left
  empty; `inline` says only that the control is small, and whether it stays beside its name on
  a phone is the style's. A `FieldGroup` is Base UI's fieldset: `disabled` turns off every
  control in it.
- `RowList`, `Row`, `RowButton`, `RowLink` and `RowListSkeleton` are the contract's.
  `RowLink` names no router: `<RowLink to="/runs/$id" params={{ id }}>` is
  `<RowLink render={<Link to="/runs/$id" params={{ id }} />}>`, and it works in a `TableRow`
  too. A `Row` takes a `label`, for a fact, or a `control`, placed by its `width` and `inline`
  as a `SettingRow` places its own. `RowButton` is Base UI's Button.
- `PageForm`, `PageFormSkeleton`, `DialogForm`, `DialogFormFooter` and `useDraft` are the
  contract's, `useDraft` from `./contract/form`. It returns `changed` and `reset` and accepts
  one save or secondary action at a time. Edits made during a save stay in the draft.
  `DialogFormFooter`'s `children` are Save's words, where they are not "Save". Both forms are
  Base UI forms: Save checks every field and focuses the first one wrong, and `onSubmit` is
  called only once all are right. A dialog holding a `DialogForm` is not closed by a press
  outside; Escape still closes it. `PageFormSkeleton` draws no footer until the form is there
  to save.
- `SearchSelect` is `Combobox`, and its option's type, `SearchOption`, is the contract's
  `ComboboxOption` (`./contract/combobox`). It is a trigger showing the choice, opening a card
  with the search at its head, the choice lit (the first option where there is none), which
  Enter takes: `placeholder` is what the trigger shows while nothing is chosen, and the
  search's too unless `searchPlaceholder` is given; `hint` is gone. `onSearch` is
  `onTermChange`, as the palette's is, and the search is emptied on closing
  (`onTermChange('')`). A choice is emptied, by its cross or by Backspace or Delete on the
  trigger, only where the combobox is given `clearable`. A Combobox and the palette mark the
  list of results `aria-busy` while they search.
- `NumberInput`, in `input`, is `NumberField`, in `number-field`, and takes what Base UI's
  takes: `decimals={2}` is `format={{ maximumFractionDigits: 2 }} step={0.01}`, and a field
  that took whole numbers by default says so, `format={{ maximumFractionDigits: 0 }}`. A number
  is written as the page's language writes it, 1,234 in English; a field that wrote 1234 says
  `useGrouping: false` in its `format`.
- `CopyField` takes `className`, says what it did through the contract's `useCopy`, and is
  read out with its value.
- `Swatch` and `ColorPicker` are the contract's, in `color`; `Swatch` is no longer in
  `indicator`. A ColorPicker's colours are radios: `aria-checked` where it was `aria-pressed`,
  and the arrow keys choose.
- `LegendItem` is the contract's, inside a `Legend`, a list: an entry is its own `<li>`, draws
  its own swatch, name, figure and word (`color`, `label`, `value`, `detail`) in place of
  `children`, and is a toggle only where given `onPressedChange`.
- `Readout` is the contract's, and `usePointerReadout`, `ReadoutAnchor` and `ReadoutRow` come
  from `./contract/readout`; `title` takes any node.
- `useAction`, `useSteadyHeight`, `useTypedSearch` and `TYPING_MS` are the contract's, in
  `action`, `steady-height` and `typed-search`, and `prefersReducedMotion` in `motion`.
- The colour scheme is the contract's, `./contract/theme`: `THEME_SCRIPT` in the document's
  head, `useColorScheme` and `setColorScheme` for the app's own control, and `useDark` for what
  no style's sheets draw. It replaces an app's hand-copied `theme.tsx`; its storage key is
  `ui.theme`, so a choice saved under the app's old key is asked for once more.
- Status colours are roles every style defines: `info`, `success`, `warning`, `danger`, and
  `ink-danger` for what is wrong, as text. A page that named `warn` names `warning`
  (`bg-warn` is `bg-warning`), and `danger-fg` is `ink-danger` (`text-danger-fg` is
  `text-ink-danger`).
- `Labels` gains the words the new components say. Said by the contract or every style:
  `notifications` (the landmark toasts are shown in), `inProgress`, `numberField`, `increase`,
  `decrease`, `showPassword`, `navigation`, `menu`, `skipToContent`, `locale`, `weekStart`,
  `weekdays`, `pickDate`, `today`, `previousMonth` and `nextMonth`. Said by `laper` alone:
  `choose`, `showing`, `noneChosen` (how a `Ruler` with nothing chosen is read out),
  `paletteSelect` and `paletteClose`. Said by `wren` alone: `page`, `previousPages`,
  `nextPages`, `pageSizeOption`, `breadcrumb`, `unsavedChanges`, `reset`, `paletteOpen`,
  `paletteMove`, `resizePanel`, `previousYear`, `nextYear`, `dropFiles`, `remove`,
  `uploading`, `filterOff`, `chosen` and `clearFilters`. `signOut` is gone. An app that writes
  all of its own words adds and removes them. `perPage` reads "Per page:", and a page's count
  "Showing 1-10 of 23".
- The primitives compile under `exactOptionalPropertyTypes`, and every optional prop takes
  `undefined` as it takes the prop left out, so an app's wrapper may pass on one it was given
  unset.
- An app keeps its own layers inside its root, as Base UI asks: `isolation: isolate` on the
  element it renders into.
- `laper`'s own:
  - `IN_PLACE` is gone: an app gives its router's navigate its own options (TanStack Router's
    `{ replace: true, resetScroll: false }`). `PAGE_SCROLLER` is gone with ScrollArea's `page`.
    `POPUP_HEAD` is gone, and a SearchField has no `popup` look. `CARD` and `SearchLook` are
    no longer exported from its files.
  - `SearchClear` is `ClearButton`. The icons gain `ChevronBigUpIcon`, `ChevronBigDownIcon`,
    `StepUpIcon`, `StepDownIcon`, `InfoIcon`, `ClipboardIcon`, `ClipboardCheckIcon`,
    `CrossCircleIcon`, `CalendarIcon`, `MonthBackIcon`, `MonthOnIcon`, `EyeIcon`, `EyeOffIcon`,
    `MenuIcon` and `SidebarIcon`; `SignOutIcon` is gone.
  - `TreeSelect` takes `searchPlaceholder` and `searching` where it took `hint` and `pending`.
  - `RankKey` takes `place` and draws its number ("#1") where it took `active` and `children`,
    the first three in gold, silver and bronze and the rest in Laper's pale grey.
  - `RollingFigure` takes `from`, what it rolls up from as it first shows (`'0'` unless given,
    `'$0.00'` for a sum of money), and draws `laper`'s Statistic.
  - The `figure` and `stale` utilities are gone, as no primitive draws with them: a figure in
    running type is `tabular-nums`, at `text-figure` where it is the figure a reader comes
    for, and what is on its way out is faded by the primitive that shows it.
- `laper` is drawn closer to Laper, which a page may notice:
  - Its colours are Laper's own, none deepened for contrast: the secondary ink is `#6b7370`,
    and red words are the danger red itself, `#dc2626`.
  - Buttons and segmented controls have Laper's squircle corners. The `squircle` utility is
    those 24px corners; the switch's own are `switch-corners`. A loading button keeps its
    words, at half strength, after the spinner, a band of light sweeping it; with no icon it
    widens by the spinner and its gap, as Laper's does.
  - `Table` draws no card: it sits on the page, or in a Section given `content="table"`, inset
    as the Section's header. Its cells are grey but the first column's, and its rows 64px.
  - `Spinner` is 14, 16 and 32px; the 32px one, alone in a panel, is in the brand.
  - `Tag` is Laper's pill. `Status` has an 8px dot and words in the ink. `Avatar` is washed in
    colours drawn from the name, its initials white. A page's `SearchInput` is Laper's gallery
    search, with no magnifier.
  - An action `Menu` is 192px wide, its rows showing the hand and lit in the dark scheme's own
    grey; a danger zone's title and a destructive menu row are in ink. The scrims of a dialog,
    a sheet and a drawer cover the window however far the page is scrolled; the drawer floats
    with its corners rounded. The popover's parts are set apart as Laper's Display popover's,
    and a header pill stays grey while the popup it opens is open.
  - `CopyField` no longer draws its label, and shows a link without its scheme. A danger
    toast's badge is a cross in a ring. A `TableSkeleton` rules its last row too.
  - An inline `SettingRow` sets its control level with the top of its name, a long hint
    running on below the two. A fact `Row` sets its name and its value apart on one line, a
    control just before the value.
  - A `NavButton`'s icon gives way to the chevron under the pointer, as a `NavLink`'s does. The
    sidebar's search is a pill. On a phone the menu's bar is 56px, its places in 14px type, its
    foot's rows 4px apart. A current `PageLink` is semibold ink.
  - `SplitPage`'s panels have Laper's lower header, 43px over its own line; on a phone the two
    share the window's height and each scrolls itself. `PanelEmpty` is Laper's empty state, a
    line in the ink under its drawing's room.
  - `Card` is 180px with Laper's binding, its quiet line 8px under its title, and
    `CardSkeleton`'s bars as tall as the lines they hold. `PaneItem` is a leaderboard row,
    lighting faintly under the pointer. A `Section` that could not be read offers to read it
    again with a small button.
  - The palette is centred, each result led by its group. `NumberField` is Laper's stepper.
    The colour picker is Laper's honeycomb, its inner rings over the outer and the chosen
    colour with no ring. `TreeSelect` opens Laper's selector card, 288px wide so its path
    reads whole, its search at its head and no tick on the choice; a search's result shows its
    path under its name. `Combobox`'s card is 224px.
  - A `Kbd`'s letters are not spaced out. A `Readout` is on the card's colour, its lines at the
    page's line height.

What is new:

- The contract's role tokens, the names an app's own pages are styled with (`ink`, `line`,
  `page`, `text-caption`), which every style defines. They are `laper`'s names but for the
  status colours above, so a page written on it changes nothing else. `chart-1`, `chart-2` and
  `chart-3` are a chart's series as each style's charts colour them.
- Every style can be installed into one app beside the others, each registry named in
  `components.json`, and their sheets built together: `data-style` on the root chooses whose
  sheets draw the page, and nothing of one style's sheets shows under another. The components
  are the ones the app's index names.
- Such an app can let its viewer choose between the styles as it runs, in `./contract/style`:
  it writes its index's list for each style (`index.laper.ts`, `index.wren.ts`), and its index
  takes the components from `await loadStyle({ laper: () => import('./index.laper'), wren: ()
  => import('./index.wren') })`, so only the chosen style's are fetched and its pages do not
  change. `STYLE_SCRIPT` goes in the document's head beside `THEME_SCRIPT`; `offeredStyles`,
  `chosenStyle` and `setStyle` are for the app's own control, and choosing starts the page
  again. The loader publishes a choice after its import succeeds. If calls overlap, only the
  latest request can publish. `Style` and `Contract` in `./contract/components` describe
  the component contracts installed in the app. Installing the loader alone brings no
  component props. An app installing `all` receives the full catalog.
- The contract, the same in every style: each component's props as a type, and what every
  style builds the same way on Base UI, which its components are made of. What shows a state
  takes one set of tones, `Tone`: `neutral`, `info`, `success`, `warning`, `danger`.
- New components, in every style: `Alert`, `Autocomplete`, `Checkbox`, `CheckboxGroup`,
  `RadioGroup`, `Radio`, `Tabs`, `Empty`, `Progress`, `Sheet`, `Drawer`, `Textarea`,
  `PasswordInput` and `CopyButton`. `CardLink`, a card's title that opens its page, and
  `PaneLink`, an entry's title that opens what it stands for, `current` on the one open.
  `TextLink`, a link in running text, and `Separator`. `ContextMenu`, a Menu's rows opened by a
  right click or a long press. `ToggleGroup` and `Toggle`, toggles on or off as one control,
  one of them or many. `DatePicker`, one day as `YYYY-MM-DD`, between `min` and `max`, picked
  from a month in a Popover. `Statistic`, a figure a reader comes for, with its label, unit,
  change and hint, in place of the figures an app wrote round `RollingFigure`
  (`<Statistic label value unit hint size="lg" />`).
- `laper` draws the new components as Laper's:
  - `Tabs` are a segmented track with a sliding thumb.
  - A `Radio` or a `Checkbox` with words is a card as wide as its column, its mark round; a row
    of them in a `flex` shares the width.
  - `Textarea` is white, 3 lines unless given `rows`, and made taller by its corner.
  - `CopyButton` is a small borderless icon, Laper's clipboard, a tick on it once copied.
  - `Alert` is as wide as its words: a capsule, and for danger a banner, its title and its
    description in one ink (danger's in the ink, a capsule's in its tone's).
  - `Empty` draws Laper's trays. `PasswordInput` is the sign-in field. `Autocomplete`'s card
    is 288px.
  - `Progress` is Laper's flat brand bar (`md` 6px, `sm` 4px). The calendar rings the day its
    focus is on, today as it opens.
- The `wren` style, a quiet, neutral one, which draws every component of the contract and
  takes more of its own: a `dashed` Button and ButtonLink, `block` and `iconPosition`; an
  `Input` in three sizes with a `prefix` and a `suffix`, and its sizes in `NumberField` and
  `PasswordInput`, with a `prefix`; `Field` in a row or stacked, with `Form` and `FormGroup`
  (which takes an `icon`) around it, and a draft's form with an unsaved-changes note, Reset and
  Cancel; a small `Switch`, `Segmented` and `ToggleGroup`; a `Select` clearable in two looks;
  a `TooltipGroup`, whose tooltips share one card; a `Popover` that may open on hover; a `Menu`
  with groups, checkbox and radio items and submenus; `toast()`, for where a hook cannot reach,
  in all five tones; a `Kbd` with its keys in one cap (`compact`), filled or borderless; a
  `Card` with an `icon`; a `Tag` in two sizes and two looks; `Empty` in two sizes; a
  `Textarea` that may grow with what is typed; an `Autocomplete` with a `suffix`; a
  `SearchInput` searching on Enter (`onSearch`) and focused from anywhere by its `keys`; a
  `CopyField` with a `prefix`; a calendar that steps by a year; a `ToolbarSeparator`; and
  `SkeletonText`, `SkeletonAvatar` and `SkeletonButton`. It brings `motion`, `clsx` and
  `lucide-react`.
- `wren`'s parts of its own: `Accordion` and `Collapsible`, sections opened by what names
  them; `DropZone` and `DropZoneFile`, files dropped or chosen and a row for each; `CodeBlock`,
  code as written, copied by its button; `FilterChips` with `FilterButton`, `FilterToggle`,
  `FilterChip` and `FilterChipTrigger`, the filters over a list; `Descriptions` and
  `DescriptionsSkeleton`, what one thing is, property by property; and `Breadcrumb`, the trail
  of places that leads to the page one is on.

## 0.3.0 — 2026-11-15

- `useTypedSearch` (`typed-search`): a search of the server as one types, asking once typing has
  rested (`TYPING_MS`) and keeping what it found last until the new results come. It never asks
  for an empty term, whatever the query does with one. It brings `@tanstack/react-query`; an
  app that kept its own copy removes it and imports this one.

## 0.2.1 — 2026-11-15

- `TableSkeleton` says why it holds at most 10 rows: a screen's worth, which is also all that is
  seen of a longer page read from the server. An app that capped its skeleton rows itself for
  that passes the page's size instead.

## 0.2.0 — 2026-11-15

- Noto Sans SC is served in its variable face, every weight in one file per unicode-range
  slice, in place of five static weights. An app removes `@fontsource/noto-sans-sc` and its
  five `@import` lines from its stylesheet; the install adds `@fontsource-variable/noto-sans-sc`
  and its line.
- `Section` takes `failure` (a `Retry`: `onRetry`, `retrying`; D35): its card says it could not read
  what it holds, with a button that reads it again, in place of its children, which are now
  optional. `Labels` gains `readFailed` and `retry`; an app with its own labels adds them.
- Counts in `ENGLISH` and `CHINESE` (rows shown, results found) set their thousands apart:
  12,345. An app with its own labels formats its counts itself.
- `SegmentedOption`, the type of a `Segmented` option, is exported.
- `TableSkeleton`'s `empty` is optional: it is said only where `rows`, the rows known to come,
  may be none. It holds at most a page of rows (10), as the `Table` it stands for shows.

## 0.1.0 — 2026-11-15

The first release: Laper's style as 52 primitive files, its tokens, base rules and six recipes,
and the lock that holds an app's installed files to what was built.

- Primitives speak English; an app gives its own words with `UiProvider labels` (`CHINESE` is
  in `labels-zh.ts`) and words its failures with `UiProvider explain`.
- Every file lands byte for byte in `src/components/ui/` or `src/styles/`, with
  `magpie-lock.ts` and `magpie.test.ts`. The test runs in the app's Vitest, in Node, and needs
  Node's types; it fails on an edited file and on any other file there but the app's `index.ts`.
- Base UI is pinned to 1.9.0.
