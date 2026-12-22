# The cromma style

Magpie's `cromma` style is a copy of the desktop app CrommaCode, as version 1.0.59 draws it: a
neutral grey window with rounded panes floating on it, Google Sans, squircle corners, keys lit
from above, cards of torn paper, pills, and one neon pink kept for what is live. This document is
the standard every change to it follows, and every app drawn by it. What it shares with every
other style, and what belongs in Magpie at all, is in `docs/contract.md`, which comes first: a
component the contract names is drawn here, not designed here.

CrommaCode comes from the maker of Laper, whom `laper` and `laper2` copy, and the two share an
ancestry: squircles, grooves, tickets. They are two designs. Where Laper is warm, bold and made of
materials, CrommaCode is neutral, quiet in its type, and flat but for its keys, and `cromma` takes
nothing from the other styles because they have it.

## Principles

1. **Copy CrommaCode 1:1 by default.** Its look, geometry and interaction, as the running app
   shows them, and as the app places them: a component is padded, spaced and aligned as the app's
   own pages do it, since an app's class may only place it. A value is measured off the app. The
   product's site is a guide to the palette, which it shares with the app to the pixel, and to
   nothing else: its components and its faces are its own.
2. **Never invent.** Where the contract asks for what CrommaCode lacks (a look, a size, a state, a
   whole component), it is drawn from CrommaCode's nearest part, in its materials, and listed in
   the register below with what it was drawn from. A difference from CrommaCode that is not in the
   register is a bug.
3. **The contract decides what it takes.** Names, props and behaviour are the contract's and Base
   UI's. What only `cromma` has is added beside the contract's props, and only where CrommaCode has
   a counterpart for it.
4. **Built on Base UI.** Where Base UI has the part, the component dresses it, as Base UI's
   documentation asks; where it has none, it is built with `useRender` and `mergeProps`.
5. **Every state, before it is done.** Resting, hovered, focused, pressed, disabled, invalid,
   loading and open states (whichever apply) match, in both schemes.
6. **Nothing waits for a use.** A token, a class or a helper arrives with the component that reads
   it.

## The reference

CrommaCode is a native application that draws every pixel itself, so there is no stylesheet or
bundle to read: the reference is what it renders. It changes every few days, so the style copies
one version, **1.0.59** (2026-12-21), run in a container at a display scale of 2 and shot in both
schemes. The shots, the scripts that take them and the ones that measure them are kept outside the
repository (see "Verifying parity"). Taking a later version is a change of its own: the same scenes
are shot again and laid over the old ones, and what differs is what changes here.

## The design

- **The window** is one grey ground (`canvas`) with panes floating on it, 24px round and 6px apart:
  the sidebar's (`pane`), the page's and a side panel's (`page`). Nothing else separates them, no
  line and no shadow.
- **Type** is Google Sans Flex, whose letters CrommaCode's own Cell Sans is, and Google Sans Code
  for code. Everything is a part of 17px, drawn at a whole pixel: a page's title 17, what is read,
  set or pressed 15, what explains, lists or labels 13, a line under a name 12. Rank is told by
  size, ink and place, and by one small step of weight, 450 over 400: what names a thing, what is
  pressed, what is chosen and a figure are in it. Bold is left to the hero line and to running
  text.
- **Every corner is a squircle** (`corner-shape: squircle` on every element under cromma's root),
  each radius named by the round corner it stands for: 4, 6, 8, 10, 12, 16 and 24px, over 0.565, where
  the squircle cuts off the same area. Every radius goes through a radius token or
  `--cromma-corner-k`; where the browser draws no squircle, the factor is 1 and the corner is the
  round one. What is fully round says so (`corner-shape: round`): a field, a select's key, a row of
  places and a menu's lit row are pills, and an icon key on a pane's head is a circle.
- **The keys** are the one material: a face lit from above under a hairline, over a short drop, and
  pressed, the light turned upside down and the drop drawn in under it. Nothing moves, grows or glows. The plain
  key's layers and the brand's are set once in `tokens.css`.
- **Grooves** hold a choice among a few: a sunken track with a thumb in it, flat but for a line.
- **Cards** are a hairline round what they hold and nothing more. **Torn paper** is the card for a
  thing: its head and what it holds are pieces of one sheet, 4px apart and joined between two
  notches.
- **Colour** is grey. The brand is the ink itself; the four status hues say how something stands;
  and `excite`, the neon pink, marks what is live and nothing else: the caret, a switch that is on,
  a panel's loader.
- **Motion** is next to none. A colour turns in 140ms on CrommaCode's one curve; what opens fades in
  over the same.
- **Focus** is the edge itself, darkened and a half thicker (`@apply cromma-focus-ring`), so a ring
  stands out of what it rings by half a pixel; round what has an edge of a colour of its own (the
  filled key, a check, a radio, a Switch, a choice's key found wrong) it stands 1.5px clear. A
  field in use and a menu's row at the keys show the same, in a wide faint shade of it.

## Stylesheets

```
registry/styles/cromma/index.css          the style's sheet an app imports, after the contract's role names: the faces, then the sheets below, in this order
registry/styles/cromma/tokens.css         tokens: cromma's own names, and the values of the contract's roles and cromma's own
registry/styles/cromma/base.css           the page components are drawn against, the focus ring, reduced motion, and the rules many sheets apply
registry/styles/cromma/parts/*.css        a drawing more than one component wears, imported in layer(components.parts)
registry/styles/cromma/components/*.css   a sheet to each component, imported in layer(components)
```

`cromma` draws its components from sheets, as `wren` does, and keeps its rules of who draws what
(`docs/wren.md`, "Stylesheets", with `cromma-` for `wren-`): a component's look is its sheet's, in
plain CSS under classes of its own; each class is drawn by one sheet; a component reaches another's
look only through what that one offers; the cascade decides between sheets, not their order.
`scripts/ownership.ts` holds every sheet and module to them in the build.

## Deviation register

Each row is a difference from CrommaCode, or a piece it lacks and what it was drawn from.

| # | Component | What the contract asks, or the web needs | What CrommaCode has | What cromma draws, and from what |
|---|---|---|---|---|
| 1 | Type | A face an app may carry | Cell Sans, CrommaCode's own cut of Google Sans Flex, which is not free to give away | Google Sans Flex at its regular and 450, letter for letter as wide as Cell Sans's regular and medium; Google Sans Code, which is free, as it is |
| 2 | Corners | A corner in every browser | Squircles | The squircle where the browser draws one, the round corner of the same name where it does not. A small key's 10px squircle runs past the middle of the key, where a browser holds it to half the height and draws it squarer than the app does, so the key takes the curve nearest to what the app shows |
| 3 | Focus | A ring on everything the keyboard reaches | The edge darkened on fields and menu rows; nothing seen on most other things | The same darkened edge on everything, 1px on a menu's row as there and 1.5px elsewhere; 1.5px clear of the filled key, a check, a radio, a Switch and a choice's key found wrong, whose own edges would hide it |
| 4 | Motion | Popups that open and close | What opens is there at once | It fades over 140ms, the time CrommaCode's colours turn in; a card on an edge of the window slides in over 200ms, as the sidebar folds, which CrommaCode does at once too |
| 5 | Reduced motion | Honoured | Not offered | Nothing transitions; the loader keeps turning, since it says work is under way |
| 6 | A phone | Every component at 390px, under a finger | A desktop window alone | The same drawing, one pane filling the window; the rows a finger presses grow, a check, a radio and a password's eye are given room round them, and a key keeps its size |
| 7 | Errors | A failure said in words, a control marked invalid | One error line in danger's red, with a small mark | That line and mark; an invalid control's edge in danger's red |
| 8 | Sidebar, search | A search at the head of the places | A key that starts a session | A field in the key's place, 36px and fully round |
| 9 | Sidebar, account | Who is signed in, at the foot, and their menu | No account in the sidebar | A 44px row in the shape of the places, the avatar on their icons' line; a plain menu whose group is headed by the name |
| 10 | Sidebar, open | One list of the app's places | A rail of the window's own views beside the sidebar, and a strip of keys over the panes, back and forward among them | Neither: the places are the sidebar's, back and forward the browser's, and the key that folds the sidebar stands at its head's end |
| 11 | Sidebar, folded | Every place kept, folded | A rail of a few fixed views | Each place a circle on the rail, its name in a tooltip |
| 12 | Sidebar on a phone | A bar that opens the places | A desktop window alone | A 48px strip on the canvas over the one pane; the sidebar's pane over the scrim |
| 13 | Page, title | A title that is the page's `h1` | A session's name in the pane's head, a settings page's title | The settings title's size, in the pane's head |
| 14 | Page, sub-pages | Links to the pages under this one | None in a pane's head | The groove a panel's views stand in, on the head's second line |
| 15 | Page, a wide window | Lines of a length that can be read | The chat's column narrower than this, in the middle under a head that keeps the pane's corner | The same, the column 1152px wide |
| 16 | SplitPage | How wide the side pane may be made | No bounds seen | The sidebar's, 220 to 520px, from 264 |
| 17 | PanelEmpty | A line for a panel with nothing in it | None | One quiet line in the pane's middle |
| 18 | Resizing | By the keyboard and by a finger | The cursor alone tells of it | A line while it has the keyboard, and a wider reach for a finger |
| 19 | Section | A description, and keys that act on all of it | A caption over the card, nothing else | A line of caption under the title; the keys at the end of the same head |
| 20 | Section, danger | A section for what cannot be undone | None | The caption in danger's ink |
| 21 | Card and Ticket, linked | To show that they can be pressed | Its cards show nothing under the pointer | The paper's edge a step darker |
| 22 | CardSkeleton | A card's place while it is read | None seen | The torn paper with bars of the placeholder's grey |
| 23 | ScrollArea at a rounded corner | A bar that keeps off the corner | Not measured | The bar stops 24px short of both ends of a pane |
| 24 | Ticket, a long name | Shown whole on demand | It fades out | An ellipsis and a tooltip; it wraps where nothing can hover |
| 25 | Empty | A picture of the style's own where the caller gives none | An icon alone | The caller's icon, and none where none is given |
| 26 | Button, loading | A sign of work in the button, its box kept | The key gives way to words ("Checking…") | CrommaCode's loader, in the icon's place or over the words |
| 27 | Button, disabled | One look for a button that takes no press | Its keys off are flat grey pills, their words a step fainter | That pill, for every key; a bare one stays bare, its words and icon in the grey of its Forward arrow when there is nothing ahead |
| 28 | Button, `lg` | A large key | Its largest is New Session, 36px | That pill, its words in caption type |
| 29 | Button, secondary | One ink for its icon | Most are a step under the words' ink, New Session's the same | A step under, always |
| 30 | CopyButton, CopyField | A key that copies | Neither | The bare circle, its mark turning to a green tick; the pill key, the mark at its end |
| 31 | Toolbar | A row of controls that is one stop for Tab | The strip that floats over a session's map | That strip, round, in the neutral materials |
| 32 | Kbd | A key's name on an Apple keyboard | Seen on Linux alone, names in words | The names in words, joined by a plus: Cmd+K |
| 33 | Separator | A line dashed, and one with words on it | Plain hairlines | The stronger hairline, dashed; words in caption type between two hairlines |
| 34 | SettingRow, a field typed in | A setting's name beside its control | The field under the name | Beside it, in the 240px column the settings' selects stand in; under it, as CrommaCode does, on a phone |
| 35 | PasswordInput | A key that shows what is typed | None | An eye at the pill's end, a bare icon key |
| 36 | NumberField | A figure that can be typed | A stepper alone | The stepper, its figure showing a field's edge while it is typed in or wrong; at a bound the key lies flat, as one that is off |
| 37 | Textarea | As tall as its `rows` | One box, for a prompt's rules | That box; at one row its corner is a plain round 14px, since a squircle's is held to half the box's height and comes out squarer than the app's |
| 38 | SearchInput | The focus shown, and work under way | Neither | A field's focus edge; the loader in the cross's place |
| 39 | Combobox, Autocomplete | A list searched, and one of suggestions | The providers' list, searched at its head | That list and its search, on the menus' card; the suggestions the same rows under the field |
| 40 | DatePicker | A day chosen from a calendar | A range of days, stepped through | The select's key; a menu's card holding the range's steps, small round days, the chosen one in the brand and today edged; the date written as the range is; the cross that clears it in the calendar icon's place |
| 41 | ColorPicker | One colour of a few | None seen | Round swatches in a row that wraps, the chosen one ringed in the ink |
| 42 | PageForm | One Save for a page | Settings that save as they change | The dialogs' foot, across the page's pane |
| 43 | What is chosen in a row | Nothing beside it moves | The words go to the medium weight, and the row shifts by up to a pixel | The same weight, the letters drawn together by what it adds |
| 44 | Toggles under the pointer | One pointed at never looks like one that is on | A light close to the one that is on; a board's chip level with the page, as when it is on | A paler light; a chip's edge a step stronger and its words in the ink, its ground kept; one that is on stays as it is |
| 45 | A row with more than it shows | A row that scrolls | It wraps on to a second line | It scrolls, its items fading out at an end with more past it |
| 46 | Segmented | As wide as its words, or as what holds it | Halves of a fixed width in the settings | Its words' width, or equal parts under `block` |
| 47 | Checkbox, neither on nor off | A mark for some of its boxes | None | The ticked box, a dash in the tick's stroke |
| 48 | Select, a placeholder | Words that stand in for a choice | A key always holds one | The secondary ink, as a field's placeholder |
| 49 | Select, where its list opens | In sight | In line with the key's end, all its keys being at the window's right | In line with the end of the key nearer the window's side |
| 50 | Select, `quiet` | A choice named by its words | It starts with an icon | The words alone, 12px in |
| 51 | Controls turned off | One look for each | Keys alone | A Select's key goes flat as a button does; a Switch and a field fade |
| 52 | Checks, radios and switches, found wrong | A wrong choice seen as one, chosen or not | None | Danger's edge, and a radio's dot in it; round a Switch a ring clear of it, since on the pink the edge would not show |
| 53 | Table, sorting | Columns that sort | No sorting | Its small chevron, up while rising and down while falling, it and the column's name in the ink while sorted by; on the others under the pointer and on focus, at half its strength |
| 54 | Table, foot | A foot in the frame | "Show more", outside the box | A band under a hairline, inside the box |
| 55 | Table, rows for a finger | Rows a finger can press | 38px rows, one line | 48px, with room for two wrapped lines |
| 56 | Pagination | Pages of rows, and how many each holds | Steps through days, two chevrons round the date | The same chevrons with `3 / 20` between; a quiet Select for the size |
| 57 | Legend | Entries that turn a series on and off, and long names | Legends to be read | An entry turned off at half strength; the name in the ink under the pointer; 36px high for a finger; one under another, the figures end in line |
| 58 | Readout | A drawing's figures at a point | None | The menus' ground, edge and shadow over the legend's rows, the total under a hairline |
| 59 | Meter, Progress | Two sizes, a tone, and a task's progress | Bars for measures alone, one hue to each: 6px on the quiet fill in a row, 4px on a stronger one under a large figure | Those two, 4px in a row too; the first chart hue, or the three status hues; a task's the same |
| 60 | Avatar | A tile for any name | A hue of each person's own | One of the four chart hues, picked from the name, so two people may share one |
| 61 | Statistic, `lg` in a grid | Large figures side by side | A pane to each | The small figures' tile, padded 16px |
| 62 | Statistic, change | How a figure has changed | Tags, and words | The change in its tone's ink, before the hint |
| 63 | What scrolls sideways | More past an edge is seen to be there | Words fade out where they are cut | A faint shade at the edge, since a table's cut may fall on blank |
| 64 | Table, a row edited | Fields and keys in a row | No editing in a row | The fields at their own 28px, a Select's key as high |
| 65 | Spinner, `lg` | A large loader | One size | The same rays at 20px, in the live pink |
| 66 | Alert | Five tones, a title, words and actions | One strip for work under way, one error line | The strip in each tone's wash; warning and danger share the app's one error mark |
| 67 | Tag | Warning and danger | Washes for success and information alone | The same wash in those hues |
| 68 | Tooltip | A label on a side of what it describes | A label that follows the pointer | That label, 6px off the element's side |
| 69 | Tooltip, shortcut | A shortcut beside the words | No such pair | The shortcut in plain words, fainter |
| 70 | Menu, a radio row under the pointer | To tell the row pointed at from the one chosen | The same grey for both | The lighter grey of any row under the pointer, so it is not taken for the choice |
| 71 | Menu, radio items | One mark for the choice | A circle in some menus, a circled tick in others | The circle |
| 72 | Menu, separators | One separator | 16px in, 8px of room, in a ticket's menu; 12px and 4px in the composer's | The ticket's, everywhere |
| 73 | Menu, a submenu's detail | Words that are never lost | Cut off | They wrap |
| 74 | Popover | As wide as what it holds | One popover, of a fixed width | 248 to 360px, on that popover's surface, in line with the end of its key nearer the window's side, a hairline over the buttons it ends in as over its Unmute |
| 75 | Dialog | A title of words, and a line under it | A glyph before some titles, no line under any | The title alone; the line in running text, 8px under the head |
| 76 | ConfirmDialog | A question to answer | None | The dialog's card without its close key |
| 77 | Sheet, Drawer | A card on an edge of the window | None | The dialog's card, 6px in from the edge, as panes stand in their window |
| 78 | CommandPalette | A search over the whole app | None | The dialog's card at its wide width, the providers' search field in its head, rows as in the composer's list of commands |
| 79 | Toast | Several at a time, and one for a failure | One at a time, of one tone | 8px apart, one above another; the disc in the tone |

## Verifying parity

Everything lives outside the repository, in `~/.config/magpie/cromma/`: the application's package
and its faces, `shots/<version>/` (every page and state shot in both schemes, two device pixels to a
CSS pixel), and `work/`: `live.sh` drives the app through a scene and shoots it, `m` measures a shot
(colours, runs along a line, a box and its corners, the size and weight of words), and `shot.mjs`
shoots the workbench at the same scale, so a crop of each is laid one over the other. After a change,
the components it touched are laid beside the app that way, and looked at by someone who did not
make the change. Nobody's name or words that a shot happens to hold is carried into the repository.
