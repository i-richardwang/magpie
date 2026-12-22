# The laper2 style

Magpie's `laper2` style is a copy of Laper's (laper.ai) logged-in app as it has looked since
its redesign of late 2026: a warm stone palette, Inter, squircle corners at large radii, and
surfaces with a material to them. This document is the standard every change to it follows,
and every app drawn by it. What it shares with every other style, and what belongs in Magpie
at all, is in `docs/contract.md`, which comes first: a component the contract names is drawn
here, not designed here. The `laper` style copies the Laper of before the redesign and is a
style of its own (`docs/laper.md`).

## Principles

1. **Copy Laper 1:1 by default.** Its look, geometry, motion and interaction, as its
   components actually run them, and as its product places them: a component is padded, spaced
   and aligned as Laper's pages do it, since an app's class may only place it. A value is
   copied from what Laper renders or from its stylesheet and bundle, never from a token's name
   alone.
2. **Never invent.** Where the contract asks for what Laper lacks (a look, a size, a state, a
   whole component), it is drawn from Laper's nearest part, in Laper's materials, and listed
   in the register below with what it was drawn from. Where Laper is plainly broken, what it
   plainly means is drawn, and listed. A difference from Laper that is not in the register is
   a bug, and the register is the owner's to approve.
3. **The contract decides what it takes.** Names, props and behaviour are the contract's and
   Base UI's. What only `laper2` has is added beside the contract's props; it carries what
   `laper` offers beyond the contract wherever the redesigned Laper still has it, so an app
   drawn by `laper` can move to `laper2`.
4. **Built on Base UI.** Where Base UI has the part, the component dresses it, as Base UI's
   documentation asks; where it has none, it is built with `useRender` and `mergeProps`.
5. **Every state is specified.** A control is not done until its rest, hover, focus-visible,
   pressed, disabled, invalid, loading and open states (whichever apply) match, in both
   schemes, including motion over time.
6. **Nothing waits for a use.** A token, a class or a helper arrives with the component that
   reads it.

## The reference

Laper changes without notice, so the style copies a dated snapshot, kept outside the
repository with the audits read from it (`~/.config/magpie/laper2/`, see "Verifying parity"):
Laper's stylesheet and bundle as served on 2026-12-12. Its stylesheet names its own design:
the tokens on `:root` and `.dark`, and a class to each material and tactile part
(`laper-app-plaque`, `laper-app-well`, `laper-ticket`, `laper-receipt`, `laper-menu-surface`).
Its bundle holds a design-system page of its own, a specimen of nearly every shared component,
which is where a component's drawing is read first, and the product's pages, which is where
its spacing is.

Laper scales its whole interface to 0.85 in a laptop-sized window. `laper2` does not: its
values are Laper's at a scale of 1.

## Stylesheets

```
registry/styles/laper2/index.css          the style's sheet an app imports, after the contract's role names: Laper's faces, then the sheets below, in this order
registry/styles/laper2/tokens.css         tokens: laper2's own names, the values of the contract's roles and laper2's own, and the materials in each scheme
registry/styles/laper2/base.css           the page components are drawn against: Laper's global rules, the focus ring, reduced motion, and the rules many sheets apply
registry/styles/laper2/parts/*.css        a drawing more than one component wears, imported in layer(components.parts)
registry/styles/laper2/components/*.css   a sheet to each component, imported in layer(components)
```

`laper2` draws its components from sheets, as `wren` does, and keeps its rules of who draws
what (`docs/wren.md`, "Stylesheets", with `laper2-` for `wren-`): a component's look is its
sheet's, in plain CSS under classes of its own; each class is drawn by one sheet; a component
reaches another's look only through what that one offers; the cascade decides between sheets,
not their order. `scripts/ownership.ts` holds every sheet and module to them in the build.

- **Every corner is a squircle**, as Laper's are (`corner-shape: squircle` on every element
  under laper2's root). What is fully round says so (`corner-shape: round`). Every radius goes
  through a radius token or `--laper2-corner-k`: where the browser draws no squircle, the
  factor is 0.565, the round corner of the same area, as Laper falls back.
- **Radii are Laper's steps**: `xs` 4, `sm` 6, `md` 8, `lg` 12 (its `rounded-sm` to
  `rounded-xl`), then laper2's own `xl` 24 (a button's, a card's, a menu's, a dialog's), `2xl`
  32 (a floating panel's) and `frame` 17.699 (the page's and the ticket's).
- **Type is Laper's scale**: 10, 12, 13, 14, 16, 20 and 30px under the contract's names, the
  body at 13px on a line of 1.5; Inter for the interface, Space Grotesk for figures
  (`--font-number`), IBM Plex Mono for code.
- **The materials** are Laper's tactile surfaces, each a set of layers set once in
  `tokens.css` for each scheme and laid down by whoever wears it: the desk the frame stands
  on; the chassis, a page's paper (a gradient under a sheen and a grain, its rim in the border,
  a drop under it); the well, a sunken track; the plaque, a raised key; the cta, the plaque in
  the brand; the ticket, the sidebar's card with its tear; a card's three depths. A colour that
  differs between the schemes is one `light-dark()`; a material's layers differ in shape
  between them, which `light-dark()` cannot say, so `tokens.css` sets them whole for each.
- **Focus** is Laper's ring, 2px of the brand at 40% hugging the edge
  (`@apply laper2-focus-ring`), but where Laper marks it otherwise (a field's glow), which the
  component draws.

## Deviation register

Each row is a difference from Laper that the owner has approved, or a piece Laper lacks and
what it was drawn from.

| # | Component | What the contract asks or Laper gets wrong | What laper2 draws, and from what |
|---|---|---|---|
| 1 | Focus | Laper shows no ring on most controls: its buttons' shadows swallow it, its rows, segments, switch and toolbar keys draw none or leave the browser's | The style's ring (2px of the brand at 40%) on everything the keyboard reaches; on a Radio the brand at full strength, as Laper's specimen; on a format-bar toggle the brand at 65% inside the toggle; on a scroll area inside its edge |
| 2 | Reduced motion | Laper ignores it | Honoured (base.css). The pixel loader keeps moving, since the contract asks a sign of work to show; a Skeleton holds still; a loading Button's sweep becomes a still wash |
| 3 | Icons | Laper's icons carry an inline `currentcolor` that beats the muted or brand class on them | What the product shows: an icon in its parent's ink, which does not change colour for feedback |
| 4 | Danger ink | `text-error` reads an unset `--error`, so errors and danger rows render in the ink | `--color-ink-danger`, as Laper's own red rows show it means |
| 5 | Sidebar, folding | Laper's app frame does not fold; the contract asks it to | The editor's 48px icon rail; one key folds and unfolds. It folds as the editor lets its panel go, on its panel-close .2s and panel-open .32s: the column narrows, what the rail lacks keeps its shape, cut off by the column and fading, and the keys go straight to their places on the rail |
| 6 | Sidebar, resizing | The app frame's widths are fixed | Laper's resize handle, from its Design page, as the sidebar's edge |
| 7 | Sidebar, search | Laper has no search in a sidebar | A sunken well with a key cap, under the perforation |
| 8 | Sidebar, rows under the pointer | Laper turns a hovered row's words to the full ink | The words keep their resting ink, so only the current row is in the full ink |
| 9 | Sidebar, account menu | Laper's head is a pressable row with the plan under the name | The contract passes a name and an avatar, so the head only says who is signed in; the menu's own head takes a plan and a destination where an app gives them |
| 10 | Sidebar, account plaque | In dark Laper's plaque keeps its resting shadow under the pointer, by an accident of its cascade | It lifts under the pointer in both schemes, as it does in light |
| 11 | Sidebar on a phone | The panel mounts with no motion and no veil | It slides in on the overlays' motion over a veil, with a close key; no shadow, as Laper's |
| 12 | Page, sub-pages | No Laper page has sub-page tabs | The segmented toolbar row Assets sets under its header |
| 13 | Page, gutter | Assets sets its header 24px in and its toolbar 32px; the home page's gutter steps at the window's sm and lg | One gutter for the header, the toolbar and the column, the home page's: 20, 32 or 40px, stepping at 640 and 1024px of the frame's width, which is the window's in an app and the box's in an example |
| 14 | Page on a phone | Below 768px Laper's whole page scrolls, its header with it | The header and the sub-pages stay, and what the page holds scrolls under them, as on a wide window (the contract's) |
| 15 | PaneItem | Laper's side lists are one line, their counts in faint mono | A second line of 12px in the secondary ink; the figure 12px sans with tabular figures |
| 16 | RowList | Laper's rows on a plaque do not answer the pointer | A row that opens what it stands for lights in the ink at 4.5%, the wash Laper's records lay under a row |
| 17 | SplitPage, PanelEmpty | Laper's inspector is not resized and centres its empty line in the panel; below 1024px its ticket stands over the chassis | The side ticket is resized by Laper's handle; stacked, below 1024px of the frame (the window's in an app, so folding the sidebar never sets the cards again), it comes after the main card (the contract's), which is never shorter than the page, as a Page's chassis, so the ticket comes whole after it. The empty line is centred wherever the page gives the card its height: both side by side, and the main one stacked; the stacked ticket, as tall as what it holds, says it with 48px over and under |
| 18 | Ticket title | Laper cuts a long title | Cut the same way, and wrapped whole where nothing can hover (the contract's Truncate), the band growing to hold it |
| 19 | Alert | Laper draws one danger banner: a sentence, no title, no action | Its recipe in every tone (neutral gentler: 7% fill, 28% edge), a title at 500 over a description, the action on the title's line |
| 20 | Empty | Laper always draws its own picture | The same; a caller's icon is not drawn |
| 21 | Separator, dashed | Laper's unlabelled dashed divider renders solid | Dashed |
| 22 | PageForm | Save is always live; a failed save is a toast; the footer is pinned outside what scrolls | Save is live once the draft is ready; why a save failed stands beside it; the footer stands on the page's foot from side to side, and follows a form longer than the page |
| 23 | Button, disabled | Laper draws it as at rest | Dimmed to 45% (its disabled IconButton's), kept in the Tab order; a press shakes it, as Laper's |
| 24 | Button, loading | Laper adds its loader before the words, widening the button | The box is kept: the loader in the icon's place and the words at 50%; with no icon the words at 85% under Laper's sweep; where less motion is preferred, a still wash and the small loader before the words, out of their padding |
| 25 | IconButton | Loading is natively disabled; never a link | Loading stays focusable and is named busy; IconButtonLink is the same look on an `<a>` |
| 26 | Toolbar | Laper's keys are separate Tab stops and its toolbars hold no words | One Tab stop (Base UI's); a readout or a caption in the secondary ink |
| 27 | ToggleGroup | Laper has no group with none or several on; its filter chips wrap onto more lines | The format bar (FormatCapsule), and RecordsFilterBar as the `segmented` look, its row scrolling where the chips outgrow it (the contract's); a disabled toggle that is on fades to 55%, not 40% |
| 28 | CopyField | Laper's link is never longer than its pill | A long value's lead is cut and the part after its last `/` or `=` kept; the whole value in the tooltip |
| 29 | ConfirmButton, CopyButton | Laper composes each per call site | One component each; a copy raises the contract's toast |
| 30 | Kbd | Laper sets one cap in a tooltip | `compact` (that cap) and `plain` (ContextMenuShortcut); the keys are read aloud, as the contract asks |
| 31 | Field, invalid | Laper has no invalid look | The field's own look in danger: its edge at rest, the glow in danger while lit; Radio, Checkbox and Select the same |
| 32 | Field | Laper has no Field | Its settings row stacked; an error 4px under the control, in the hint's type, as its sign-in form places one |
| 33 | SettingRow | Laper's row never narrows and has no error | It stacks on a phone; the error under the control; a segmented control's column 320px |
| 34 | Textarea | `resize-vertical` is missing from Laper's sheet, so it resizes both ways | Vertical |
| 35 | PasswordInput | Laper's eye is skipped by Tab and unnamed; its only fields are the 48px sign-in ones | A named toggle the keyboard reaches, at Input's sizes |
| 36 | NumberField | Laper's step snaps its hover scale (it eases `transform`, not `scale`) | The scale eases; read-only steps fade as disabled ones |
| 37 | SearchInput | Laper has no component and no searching state | Its Assets search; the loader in the clear cross's place while searching; the cross is for a pointer |
| 38 | Autocomplete | Laper has none | Input over the menu surface's rows; a group's heading in the 10px hint type |
| 39 | DatePicker | Laper's calendar is collapsed (its build drops `--cell-size`) and draws an opaque square inside its card; Clear shows once a day is chosen | 32px days, as its classes name; the month clear on the menu surface; six weeks always; an error when invalid; Clear only where `clearable` |
| 40 | Swatch | Laper has no component | Its chart tooltip's square; shades and the hatch are laper2's own |
| 41 | Checkbox | Laper's product marks a choice of several with its round mark, which is its radio's | The square box of "don't ask again"; mixed, a dash on the brand; its words in the ink, as a Radio's; the 4px its ring stands clear by goes round the box too, where Laper's touches it, and hangs out before it; in a frame of rows it hangs out all round, so the words stand level with a fact's name and end where the row does |
| 42 | Tabs | Laper's list grows and never scrolls | More tabs than fit scroll, a name too long is cut (the contract's); the row fades at an end with more past it, far enough that the words nearest it are dimmed, the well shaded there too, and in a row that scrolls a tab among others leaves 48px at each side for the next one's words |
| 43 | Select | Laper's dropdown shows no tick; nothing loads | A tick on the chosen option; `loading` sets the loader in the chevron's place; the grain stays in WebKit |
| 44 | Combobox | Laper's selector cards differ | The chosen row ticked in the brand (EntityRosterPopover); one line of key hints, which goes while the card has nothing to choose |
| 45 | TreeSelect | Laper has none | Its selector card and menu rows; the path and the key hints are laper2's, and the card is 288px, not the selector's 224px, so a path three deep reads whole |
| 46 | ColorPicker | Laper's lens holds its full palette | Fewer colours stand in a smaller lens |
| 47 | Tag | Laper's Tag defaults to `sm`, but its product sets `xs` everywhere; `info` has no rule and renders grey; the dark glow is a touch wider | `xs`; `info` in the info blue; the light page's spread in both schemes |
| 48 | Avatar | Laper's has a loading sweep and a presence dot | Neither: the contract has no such state |
| 49 | Table | Laper's rows have no padding, its head stands in a band, its figures are start-aligned, its foot says "Rows: N", its empty table says "No data" with no head, the arrow of its sort follows every name, and a hovered head washes its column | 4px over and under a row, so two lines fit its 48px; the head scrolls with the rows; figures end-aligned under end-aligned heads, the arrow before the name there, so the two end in line; the invoice grid's Pagination as the foot; an empty table keeps its head over an Empty; no column wash |
| 50 | Statistic | Laper has no shared component | `lg` from Referrals (Inter 28/600, label above), `md` from Usage (Space Grotesk 20/700, label below); a grid is its plaque split by hairlines, with one between lines where it wraps; the unit and the change line are laper2's |
| 51 | Progress | Laper's track is `--muted`, which is a card's own ground in dark | The loading bar's track, the ink at 12% on the ground |
| 52 | Meter | Laper never colours a meter by how full it is | Warning and danger in its Progress variants' hues; the fill cut square, as the Context meter's |
| 53 | Legend | Laper has only Context's tiles | The tiles, stacked or in a row, with a detail line, chips, and a toggle that dims the rest; a pressable tile's edge and name darken under the pointer |
| 54 | Readout | Laper's card has no total | A total row in the card's type |
| 55 | Ruler | Laper's ruler only measures | A selection shaded in the data green |
| 56 | Status | Laper's indicator has no name; its done dot is the tech green, glowing, where its pills say success in the brand | A mark names itself in a tooltip; a pill in the brand; the lone mark in the tech green with the 2px glow |
| 57 | Truncate | Laper shows cut words in a native `title` | The style's tooltip; where nothing can hover the words wrap whole |
| 58 | Dialog | Laper lets a title run under the close key, and what scrolls under a title alone run under it too; its sizes vary by call site | The header keeps the key's room, and the body scrolls from 12px under the header, clear of the key, so its ring is whole; `lg` is 700px, the body's gap 20px, the foot's 12px; cards cap at 90% of a phone's width |
| 59 | ConfirmDialog | Laper ignores Escape and leaves the focus on the trigger | Escape answers Cancel, Cancel takes the focus, and there is no close key (the contract's) |
| 60 | Drawer, left Sheet | Laper has neither | The bottom card rising on its drawer curve; the edit drawer mirrored |
| 61 | Menu | Laper's kit has no link row | MenuLink drawn as an item; checkbox, radio, group and submenu rows from its kit |
| 62 | Popover | — | Banded as Laper's display settings, with no arrow |
| 63 | Tooltip | Laper's has no cap | 280px at most; above by default, as its icon keys' tips |
| 64 | CommandPalette | Laper's is centred and grows round its middle, with no group headings | It hangs from the top so its field stays put; groups are headed; rows wrap; the footer stays on a phone |
| 65 | Toast | Laper cuts a message at two lines and gives toasts behind the front one its width | The message and the title wrap whole and the toast grows; toasts behind keep their own width; the title is the bold line; no action |
| 66 | Section, what it holds read again | A page being read draws skeletons; nothing was found marking what is read again in place | It fades to 60%, as a list does while it is searched, 150ms late and over 300ms, so a quick answer does not flicker, and comes back at once |
| 67 | Skeleton on a light page | `--accent`, an opaque grey | The same grey laid as the ink at 3.5%: alike on the page, and seen on a plaque, whose foot is darker than the grey |

## Verifying parity

The snapshot, the audits and the probes live outside the repository, in
`~/.config/magpie/laper2/`: `bundle/<date>/` (Laper's stylesheet and every chunk of its bundle,
the stylesheet also one declaration to a line, and its tokens in both schemes side by side),
`audit/<domain>.md` (what Laper's product renders for each component: its DOM, classes, values
in both schemes, states, motion, how the product places it, and what it lacks), and `work/`
(`lib.mjs` drives Laper and the workbench with real input over CDP; `launch.sh` starts a
browser for it). After a change, the components it touched are compared with their audit's
values, and looked at beside Laper by someone who did not make the change. What moves is
compared a frame at a time: Laper's motion and ours recorded at the same width, side by side,
as a still shows neither a jump nor a stutter; `bun run motion` holds every motion to not
jumping (docs/contract.md, "How a style is held to it").
