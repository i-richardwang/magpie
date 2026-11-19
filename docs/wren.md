# The wren style

`wren` is the quiet, neutral style that two of the apps Magpie serves each keep a copy of: a
near-black brand, hue kept for status, the system's typefaces, springs under a press. This
document is the standard every change to it follows. What it shares with every other style
is in `docs/contract.md`, which comes first: a component the contract names is drawn here,
not designed here.

## Principles

1. **Draw what the source draws.** The source is the library both apps' copies were taken
   from, as its current release draws it: a component's look, geometry and motion are read
   from it live, in both schemes and every state. The apps' copies are older; they move to
   this drawing when they take wren. Where the library has no component, part, size or state
   the contract asks for, it is drawn from the library's nearest part (a Meter as its progress
   line) and recorded in the register below. Where nothing comes near, it is not drawn here
   until the owner agrees how.
2. **The contract decides what it takes.** Names, props and behaviour are the contract's and
   Base UI's, not the source's: `variant` not `type`, `sm` not `small`, `onValueChange` not
   `onChange`. What only wren has is added beside the contract's props.
3. **Built on Base UI.** Where Base UI has the part, the component dresses it, as Base UI's
   documentation asks; where it has none, it is built with `useRender` and `mergeProps`.
4. **Nothing waits for a use.** A token, a class or a helper arrives with the component that
   reads it.
5. **What is read holds 4.5:1, and a mark that stands alone 3:1**, in both schemes. Where the
   source falls short, the value is deepened here, the token's comment says so, and the
   register records it.
6. **It names nothing of its sources.** Its files land in apps, so they say what a thing is,
   never where it came from.

## Stylesheets

```
registry/styles/wren/index.css          the style's sheet an app imports, after the contract's role names: the sheets below, in this order
registry/styles/wren/tokens.css         tokens: wren's own names, and the values of the contract's roles and wren's own, grouped by what they are
registry/styles/wren/base.css           the page components are drawn against, the focus ring, reduced motion
registry/styles/wren/components/*.css   a sheet to each component, imported in Tailwind's components layer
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
  at the top level of its sheet, where Tailwind keeps it.
- **A component's look is its sheet's**, in plain CSS under classes of its own. Its `.tsx`
  names those classes and carries no utilities, so nothing has to be merged: a utility an app
  passes overrides the sheet because utilities come after the components layer. The one
  utility a component names is Tailwind's `sr-only`, on words only a screen reader hears: it
  draws nothing, and is the same in every app.
- **A sheet comes after every sheet it builds on**: `index.css` imports first the drawings
  other sheets build on (a Button's, a Progress's, the homes below), each after any it builds
  on itself, then every other component's sheet in alphabetical order. Where two sheets set
  the same thing on one element, the one that builds wins by coming later, so no selector is
  doubled to outweigh another sheet.
- **Classes** are `wren-<component>`, then `wren-<component>-<part or modifier>`: `wren-button`,
  `wren-button-sm`, `wren-button-icon`. Blocks stand in the order they apply: the box, its
  sizes, its looks, what a prop adds, its parts.
- **State is read from what Base UI writes**: `[data-disabled]`, `[data-checked]`,
  `[data-invalid]`, `[data-pressed]`, `[data-open]`, `[data-starting-style]`. A state Base UI
  does not mark, the component marks the same way (`data-measured` on a measured track,
  `data-searching` on a list whose options are on their way). Not from `:disabled` or an ARIA
  attribute.
- **Colours are role tokens.** One that changes with the scheme and is not a token is one
  `light-dark()` of its two values; there is no `.dark` selector.
- **A token one component needs lives in its sheet**, on the component's class, named
  `--wren-<component>-<what>`. It moves to `tokens.css` when a second component reads it. A
  role every style has is named as the contract names it (`ink`, `line`, `page`).
- **A drawing more than one component wears has a home of its own**, named for what it is and
  not for any one of them: `listbox.css` (`wren-listbox-*`) is the list of options a Select, a
  Combobox and an Autocomplete open, `choice.css` (`wren-choice-*`) is the label a Checkbox
  and a Radio hold their words in, `panel.css` (`wren-panel-*`, drawn by `PanelHeader`,
  `PanelBody` and `PanelFooter` in `ui/wren/panel.tsx`) is the header, body and foot inside a
  Dialog, a Sheet and a Drawer, and the veil, viewport and motion of a panel on an edge of the
  screen, and the input's shell (`inputShell` in `ui/wren/input.tsx`) is the field every
  component that is typed into is drawn in. What one of its wearers draws apart, it sets as
  the home's custom properties on its own class (`--wren-panel-inset` on `.wren-dialog`).
- **A component drawn as another is** wears that one's classes and keeps only what differs in
  its own sheet: Tabs are a Segmented's track, thumb and options (`tabs.css` adds the shadow,
  the brand colour and the panel), a Combobox's trigger is a Select's, a Meter is a Progress
  in a tone's hue, and a toolbar's buttons and a CopyButton are a Button's bare icon square
  (`wren-button-glyph`).
- **Focus** is `@apply focus-ring` on what takes it. A component that draws its ring on
  another element reads the `--focus-ring-*` variables.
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
- **One step stacks them all**, `--z-index-popup`, set on the positioner: a later popup covers
  an earlier one by coming after it in the document.
- **Its surface** is `raised`, edged by a hairline drawn with its shadow:
  `box-shadow: var(--shadow-md), 0 0 0 1px var(--color-raised-line)`. A shadow is a step of
  `--shadow-*` by how large the thing is: `sm` for a tooltip, `md` for a menu, a list of
  options, a popover and a toast, `lg` for a dialog.
- **It opens and goes by Base UI's marks**, on the popup: where it comes from and returns to is
  set under `[data-starting-style]` and `[data-ending-style]`, which side it is on is read from
  `[data-side]` (where it landed, not where it was asked for), it grows from
  `var(--transform-origin)`, leaves faster than it came on `--ease-accelerate`, and does not
  move at all under `[data-instant]`. How long one kind takes is its sheet's
  (`--wren-<component>-enter`, `-exit`).
- **Its width is capped by `--available-width`** on the popup, and any fixed cap goes on an
  element inside it: Base UI sets that variable to `max-content` while it measures.
- **What opens it is the caller's element**, given to Base UI's trigger as `render`, so it
  keeps its own role and name. A menu's or a popover's trigger is marked `data-pressed` while
  its popup is open, which a tooltip's is not: a button reads that mark to stay pressed.

## Components

- **Class names are joined with `clsx`.**
- **Sizes** are `sm`, `md` and `lg`, `md` unless given.
- **Icons a caller passes are nodes**, sized by the slot they land in. Glyphs a component
  draws itself (a chevron, a cross, a tick) are Lucide's, from `lucide-react`.
- **Words a component says for itself** come from the contract's `Labels` (`useLabels`), in
  English and in Chinese. A new word is added to both.
- **A file imports the files beside it, the contract and packages**, and nothing else.
- **Comments say what a thing is for and why it is so**, in plain English, as if it had always
  been this way: no history, no comparison with what it replaced.

## Deviation register

Each entry names what the source draws, what wren draws instead, and why. Every entry has the
owner's approval; a new one waits for it before the code that needs it lands.

| # | Where | Source | Ours | Why |
|---|---|---|---|---|
| D1 | Words in grey, in a hue, and on danger | A hint, a placeholder or a total in #8a8a8a; words in a hue at their text step; a destructive button's label on #f35837 | `ink-hint` #727272, the `ink-` steps and `danger-solid` deepened on a light page as little as reaches 4.5:1 | What is read holds 4.5:1 |
| D2 | Warning standing alone | Amber #feb400, 1.8:1 on a light page | `warning-mark` #bd8600 on a light page (3.2:1) for a dot with no words, a notice's glyph and a meter's bar | A mark that stands alone holds 3:1 |
| D3 | A neutral dot standing alone | #b0b0b0, 2.2:1 on a light page | `ink-3` | The same |
| D4 | Status at work | A pulsing dot for work under way | No pulse; work under way is the Status's `icon`, a turning ring in the dot's place | No tone of the contract's means work under way |
| D5 | Meter | None | The progress line, in success, warning (D2) and danger for its tones | The contract's Meter, drawn from the library's nearest part |
| D6 | Spinner and reduced motion | Stops | Keeps turning | Still, it would read as stuck (the contract) |
| D7 | Scroll area focus | Takes focus and shows nothing | The focus ring on its viewport | A keyboard sees where it is |
| D8 | Password show/hide | Passed over by Tab | A toggle reached after the field, named, pressed while the password shows | The contract's toggle |
| D9 | Confirm dialog | A close button in its corner | Cancel and the action only | The contract settles a confirmation's two buttons |
| D10 | Drawer height | Fixed at 378px | As tall as what it holds | The contract's Drawer |
| D11 | Group folding | Only a boxed group folds | A group under its rule folds too | The contract's `collapsible` |
| D12 | An empty table | Keeps its column names over the empty line | The empty line alone | The contract's Table with no rows |
| D13 | Tabs that do not fit | The tabs past the edge are gathered in a menu at the track's end | The track scrolls sideways | One way for every style's Tabs to outgrow its row |
| D14 | Copy field, long value | Cut off at the box's edge | Scrolls sideways, its scrollbar hidden | All of what is copied can be read |
| D15 | Combobox while typing | No option lit | The first match lit | The contract's Combobox: Enter takes the match one has typed toward |
| D16 | Pagination with one page | Disabled steps round a lone "1" | The count alone | The contract's: on a single page there is nothing to step |
| D17 | Account in the sidebar | The name alone, its row 48px | The name over a line on the account (12/16, grey), its row 58px where it has one | The contract's SidebarAccount `detail` |
| D18 | Account menu | A 300px card pinned over the trigger: who is signed in, figures on their use, then the menu | A Menu under the trigger holding the app's rows | The contract's SidebarAccount: what the menu holds is the app's |
| D19 | Narrow window | One 44px header holding the menu button, the page's title and its actions | A 44px bar (the menu button and the logo) over the page's own header | The contract's one list of places: the bar is the sidebar's, the header the page's |
| D20 | The sidebar's fold button | Shown while the pointer is over the sidebar | Shown while the pointer or the focus is in it | A keyboard sees what has the focus |
| D21 | Page header | 44px, a taller control spilling out of it | At least 44px, growing to hold a taller control | A control is never cut off |
| D22 | Skip link, retry, danger | None in the app's frame or its settings groups | A skip link drawn as the docs site's, shown only while it has the focus; a section that could not be read says so on its empty line with a small Button to read it again; a danger section titled in `ink-danger` (D1) | The contract's AppShell and Section, from the source's own pieces |
| D23 | Icon button disabled | Disabled natively: out of the Tab order, no tooltip | Said to be unavailable: focusable, its tooltip shows | The contract's Button |
| D24 | Descriptions of figures | None | `justified`: each value at its row's end in figures of one width | A list of numbers reads down its column |
| D25 | Descriptions loading | None | DescriptionsSkeleton: Skeleton bars in the list's own grid, hidden from assistive technology | A list keeps its place while it loads |
| D26 | Save at rest | Enabled in the form's own demo; disabled in the app's save bar | Disabled until the draft has changed and is ready | The contract's rule, as the app's save bar has it |
| D27 | A save that failed | Not said in the footer: the app raises a toast | The reason at the footer's start, in the danger colour, said as an alert | The contract says a failure where it is saved |
| D28 | A row lit in a list | The row is itself the tile: 12px in, 8px rounded, rows 2px apart and unruled | A tile 4px inside the ruled row, 8px rounded, filled over 150ms, the text 12px in as the source's | A list keeps the rules of a settings group |
| D29 | A setting's `width` | One control column | `width` changes nothing | The source has one width |
| D30 | A setting holding a Segmented | None | The Segmented at its own size at the row's end, stacked under its name on a phone as a switch's row is | A small control is laid out as the switch is |
| D31 | Card | No card of its own: a block's surface, the layout left to the app | The outlined block's surface, 8px rounded; its layout, arrow and icon tile as the apps' summary card has them | The source gives the surface only |
| D32 | A side panel's entry | Every row acts and leads with an icon | No leading icon; an entry that opens nothing is in full ink and is not lit | No app passes an icon; a row that opens nothing must not look as if it did |
| D33 | What a card or entry cannot show | None | Its reason and a way to put it right, drawn as a section's failure line (D22) | An app must say why a reading is missing, and where to fix it |
| D34 | Colour choice by keyboard | Not focusable | Tab reaches the chosen colour, ringed, its name in a tooltip; the arrow keys choose | The contract's ColorPicker is a radio group |
| D35 | Colour choice at rest | Nothing chosen is possible | One colour is always chosen | The contract's value |
| D36 | Swatch, middle size | None | 10px | A legend beside a title |
| D37 | Link in running text | No inline link of its own | Drawn as the apps' text link | The apps are the only source |
| D38 | Radio rows in a menu | None: the menu has checkbox and switch rows only | Base UI's radio group and radio items, drawn as the checkbox row under a group heading | One choice of a few, in a menu |
| D39 | Leading figure | No large statistic in 6.16 | The apps' leading figure, the change beside the name in its tone | The source's own is deprecated |
| D40 | Legend in a column | Names in a row only | Entries one under another, the figure at the line's end, the word under it | A legend beside a chart |
| D41 | Readout rows | Listed last series first; no row dimmed, no total | In the order given; a row dimmed as its legend entry is, and a total under a rule | One order in every style; picking a series out, and a sum |
| D42 | A side panel's edge under the pointer | A tab mid-edge to fold it, the line parted round it | The line lit whole, no tab | A SplitPage's side panel does not fold |
| D43 | A side panel on a narrow window | Opened over the page: a modal below 1280px, or a drawer | Under the main panel, across the card, not resized | The content stays in view; the contract opens no drawer for it |
| D44 | A one-of toggle group | Keeps one on: pressing it again does nothing | Pressing the one that is on leaves none | The contract's ToggleGroup is things on or off; one always on is a Segmented |
| D45 | A toggle's resting words | #8a8a8a | `ink-hint` | Contrast |
| D46 | Command palette's veil | A black mask | wren's scrim | One veil for every layer |
| D47 | Command palette's foot | "Ask AI" with Tab | Esc | No AI to ask; Esc closes it |
| D48 | Command palette's results | Unnamed in a search | Each group named | The contract's results come in named groups |
| D49 | A date panel's keys | None: the panel takes no keys | The arrows, Page Up and Down, Home and End, as the contract's | A keyboard reaches every day |
| D50 | A date picker's trigger | An input a date is typed into | A button that opens the calendar | Typing needs a parser for every language's dates |
| D51 | A date picker's placeholder | The field's placeholder ink | `ink-hint`, as wren's other placeholders | One placeholder ink |
| D52 | Today in a date panel | Only with `showNow` | Always | The contract's Today |
| D53 | A date panel's caption | Opens a month's and a year's panel | Names the month; « » step a year | Year steps reach as far; fewer panels to learn |
| D54 | A date picker in dark | Edged on the page | Edged, as the original, where wren's Input and Select are filled | It follows its original |
| D55 | A code block under the keyboard | Its copy button and language stay hidden; only the button's ring shows | Shown while the focus is in the block, as under the pointer | One sees what Tab reached |
| D56 | A disabled drop zone under the pointer | Its edge lit | Not lit | Nothing that cannot be used looks as if it could |
| D57 | A file's bar in a drop zone | An 8px bar of its own | wren's Progress, 4px | One Progress in the style |
| D58 | A filter only on or off | None: every filter opens a menu | FilterToggle, the filter's button without its arrow, saying whether it is pressed | A filter with no values to pick |
| D59 | Clearing every filter | Clear in each filter's own menu | A Clear all at the row's end, where the app gives `onClear` | One press to start over |
