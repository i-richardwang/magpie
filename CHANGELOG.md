# Changelog

What each release gives an app, and what the app changes to take it. An app takes a release by
naming its tag in `components.json` and installing again:

```sh
MAGPIE_TOKEN=$(gh auth token) bunx shadcn add @magpie-laper/all --overwrite
```

## Unreleased

More of what the apps use is the contract's, drawn by every style, so an app that uses it can
switch style too, and let its viewer choose the style as it runs.

- An app that installs more than one style can let its viewer choose between them as it runs,
  in `./contract/style`: it writes its index's list for each style (`index.laper.ts`,
  `index.wren.ts`), and its index takes the components from `await loadStyle({ laper: () =>
  import('./index.laper'), wren: () => import('./index.wren') })`, so only the chosen style's
  are fetched and its pages do not change. `STYLE_SCRIPT` goes in the document's head beside
  `THEME_SCRIPT`; `offeredStyles`, `chosenStyle` and `setStyle` are for the app's own control,
  and choosing starts the page again. The contract's types as a whole, `Style` and `Contract`,
  come in `./contract/components`. An app that keeps to one style changes nothing.
- `Card`, `CardGrid` and `CardSkeleton` are the contract's, in `card`: `laper`'s `Paper`,
  `PaperGrid` and `PaperSkeleton`, whose `paper` file is gone. `CardLink` is new: a card's
  title that opens its page, an `<a>` or the router's link through `render`.
- `PaneList` and `PaneItem` are the contract's. `PaneLink` is new, an entry's title that opens
  what it stands for, `current` on the one open.
- `PaperUnavailable` and `PaneUnavailable` are gone: a Card or a PaneItem takes
  `unavailable={{ reason, action }}`, where `reason` was `status`. Card, CardSkeleton and
  PaneItem take no `index`: a grid or a list counts its own. A CardGrid and a PaneList are
  lists (`<ul>`, taking `aria-label`), and an entry's title is an `h3`.
- `Swatch` and `ColorPicker` are the contract's, in `color`; `Swatch` is no longer in
  `indicator`. A ColorPicker's colours are radios: `aria-checked` where it was `aria-pressed`,
  and the arrow keys choose.
- `TextLink` and `Separator` are new. `ConfirmButton` is the contract's, and so is
  `Labels.confirm`.
- The colour scheme is the contract's, `./contract/theme`: `THEME_SCRIPT` in the document's
  head, `useColorScheme` and `setColorScheme` for the app's own control, and `useDark` for what
  no style's sheets draw. It replaces an app's hand-copied `theme.tsx`; its storage key is
  `ui.theme`, so a choice saved under the app's old key is asked for once more.
- `SplitPage` and `PanelEmpty` are the contract's, in `split-page`, no longer in `page`; their
  props are unchanged, and each panel is a region named by its title. A side panel's width,
  where a style lets it be dragged, is kept (`useSidePanelWidth`, `setSidePanelWidth`).
- `ContextMenu` is new: a Menu's rows opened by a right click or a long press.
- `CommandPalette` and `useCommandShortcut` are the contract's, in `command`. A result's `link`
  is an `href`, or the router's link drawn through `render`. The shortcut is Cmd+K on an Apple
  keyboard and Ctrl+K elsewhere (`SEARCH_KEYS`); `pressedKeys` comes from `./contract/kbd`.
- `PaginationLinks` is the contract's: it takes `href(page)` or `render(page)` and no longer
  steps through the router itself. A step with nowhere to go is a link with `aria-disabled`;
  a single page shows its count.
- `ToggleGroup` and `Toggle` are new: toggles on or off as one control, one of them or many.
- `DatePicker` is new: one day as `YYYY-MM-DD`, between `min` and `max`, picked from a month
  in a Popover. `Labels` gains `locale`, `weekStart`, `weekdays`, `pickDate`, `today`,
  `previousMonth`, `nextMonth`, `previousYear` and `nextYear`: an app that writes all of its
  own words adds them.
- `Statistic` is new: a figure a reader comes for, with its label, unit, change and hint, in
  place of the figures an app wrote round `RollingFigure` (`<Statistic label value unit hint
  size="lg" />`). `RollingFigure` stays `laper`'s own, and draws `laper`'s Statistic.
- `Legend` and `LegendItem` are the contract's: an entry draws its own swatch, name, figure and
  word (`color`, `label`, `value`, `detail`) in place of `children`, is its own `<li>` inside a
  `Legend`, and is a toggle only where given `onPressedChange`.
- `Readout` is the contract's, and `usePointerReadout`, `ReadoutAnchor` and `ReadoutRow` come
  from `./contract/readout`; `title` takes any node. `Labels.total` is the contract's.
- `laper`'s `SplitPage` is laid out as Laper's on a phone: the two panels share the window's
  height and each scrolls itself. `PanelEmpty` is Laper's empty state, a line in the ink under
  its drawing's room. `TreeSelect` opens Laper's selector card, 224px wide, its search at its
  head and no tick on the choice; a search's result shows its path under its name.
- `wren`'s menu draws a submenu's row ending in a small solid triangle, a group's heading in
  the lighter grey, and a ticked row's tick in the icons' colour.
- `wren` has parts of its own: `Accordion` and `Collapsible`, sections opened by what names
  them; `DropZone` and `DropZoneFile`, files dropped or chosen and a row for each; `CodeBlock`,
  code as written, copied by its button; and `FilterChips` with `FilterButton`, `FilterToggle`,
  `FilterChip` and `FilterChipTrigger`, the filters over a list. `Labels` gains the words they
  say: `dropFiles`, `remove`, `uploading`, `filterOff`, `chosen` and `clearFilters`.
- Each style draws more as its original does.
  - Colours are the originals' own, none deepened for contrast. `wren`: danger `#f35837`,
    warning amber, placeholders `#b0b0b0`, hints `#8a8a8a`, links in prose in the link blue;
    the `warning-mark` and `danger-solid` tokens are gone. `laper`: grey-550 `#6b7370`, warning
    `#f59e0b`, red words `#dc2626`, a status's words in its colour.
  - `laper`: Tag is Laper's pill; Empty draws Laper's trays; Alert is as wide as its words, a
    capsule and for danger a banner, its title and last action in its tone and its description
    in the notice's ink; Checkbox is the round mark; Textarea is white; PasswordInput is the
    sign-in field; a page's SearchInput is Laper's gallery search, with no magnifier;
    CopyButton is a small borderless icon; Card is 180px with Laper's binding; PaneItem is a
    leaderboard row; the palette is centred, each result led by its group; the sidebar's search
    is a pill; a current PageLink is semibold ink; a danger zone's title and a destructive menu
    row are in ink; the popover's parts are set apart as Laper's Display popover's; the drawer
    floats with its corners rounded; NumberField is Laper's stepper; the colour picker is
    Laper's honeycomb, its inner rings over the outer and the chosen colour with no ring;
    Combobox's card is 224px and Autocomplete's 288px; Progress is Laper's flat brand bar (`md`
    6px, `sm` 4px); a fact Row's control sits before its value; a table in a Section is inset
    as its header; the calendar rings the day its focus is on, today as it opens. `RankKey`
    takes `place` in place of `active`, coloured gold, silver and bronze.
  - `wren`: Avatar draws a pixel pattern seeded by the name; PaneList sits inside its
    container with the avatar slot, and what a PaneItem holds sits at the row's end; CodeBlock
    colours TypeScript, JavaScript, JSON and Shell; DropZone's files carry coloured file icons;
    the palette dims the page in black; filters are 6px rounded; a column Legend keeps each
    entry on one line; a block Segmented cuts long labels; Card columns start at 280px with
    12px corners; SplitPage's side pane is 360px; Table rows are 47px and keep their column
    names with no rows; a Statistic's currency sign is small; Meter's and Progress's labels are
    grey and their values dark.
- Role tokens gain `chart-1`, `chart-2` and `chart-3`, a chart's series as each style's charts
  colour them.
- `Select` takes `size` (`sm`, `md`) in every style. `Autocomplete` takes `heading`.
- `PaneItem` takes an `avatar` before its title, and `laper` a `rank`. `CommandItem` takes an
  `icon`. An Autocomplete option takes an `icon` and a `detail`. `TableHead` takes `sort` and
  `onSort`. `Row` takes `inline`.
- `Avatar` draws what its style draws from `name`; `initialsOf` is gone. `Empty` may draw its
  style's own picture in place of `icon`.
- Autocomplete and Combobox open with a row lit, which Enter takes.
- A Popover given no `align` lines up as its style's original does.
- `Labels` gains `paletteSelect` and `paletteClose`.
- A style's typefaces and the lock's Node types are installed within the major Magpie is
  tested on, as every other package is.
- `useAction`, `useSteadyHeight`, `useTypedSearch` and `TYPING_MS` are the contract's, in
  `action`, `steady-height` and `typed-search`, and `prefersReducedMotion` in `motion`.
- An Avatar's `children` are the contract's, as both styles drew them. `CommandGroup` and
  `CommandPaletteProps` take no type, and a result's `description` is a string or absent, not
  `null`. `wren` exports `CardProps`, and its sidebar's edge is named for assistive
  technology, Page Up widening the sidebar as it widens a side panel.
- `laper`'s `ScrollArea` takes `scrollRestoration` as a switch: given, the area takes a name
  of its own for the router, as `scrollRestoration="own"` did; `"page"` and `PAGE_SCROLLER`
  are gone. A pill `Combobox` is read out as what it chooses, then the choice ("Tree: Oak"),
  as a TreeSelect is. `laper`'s `SortUpIcon` and `SortDownIcon` are `ChevronBigUpIcon` and
  `ChevronBigDownIcon`, and its icons gain `InfoIcon`, `EyeIcon`, `EyeOffIcon`, `MenuIcon` and
  `SidebarIcon`.

## 0.4.0 — 2026-11-16

Magpie holds more than one style, and a contract they all keep (`docs/contract.md`): an app
written against it is drawn by whichever style it installs. `laper` is joined by `wren`, which
draws every component of the contract.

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
- `ButtonLink` names no router: it is an `<a>`, or the app's link drawn in its place.
  `<ButtonLink to="/reports">` becomes `<ButtonLink render={<Link to="/reports" />}>`, checked
  against the app's routes as before.
- A loading `Button` says so in its name, for a screen reader: "Save in progress". `Labels`
  gains `inProgress`; an app with its own labels adds it.
- `TextInput` is `Input`, Base UI's name for it, and takes what Base UI's Input takes.
- `Button` takes what Base UI's Button takes. `className` is a string, for placing it; `style`
  is not taken.
- `Segmented`: `fullWidth` is `block`; an option's `icon` is a node (`icon: <ListIcon />`), no
  longer a component; an option can be `disabled`. `SegmentedOption` is the contract's,
  `./contract/segmented`.
- `Avatar` takes a `name`, whose initials it draws; `children`, where an app draws something
  else in their place, are optional. `size="card"` is `size="md"`, the size it has unless given.
- `Field` takes nodes for `label`, `hint` and `error`, and Base UI's field's own props (`name`,
  `disabled`, `validate`, `validationMode`). An `error` of `false` or `''` is no error. The hint
  stands under the label and stays while there is an error, which is said under the control,
  whatever found it: the app's `error`, `validate`, the browser's checks or the form's errors.
- `Tooltip` opens on any of the four sides.
- `useToast` is the contract's: `export { useToast } from './contract/toast'` in an app's
  `index.ts`. `tone: 'ok'` is `tone: 'success'`, still what a toast is unless told. A `danger`
  toast is told to a screen reader at once, as an alert. `Labels` gains `notifications`, the
  name of the landmark toasts are shown in; an app with its own labels adds it.
- `MenuItem`'s `danger` is `variant="danger"`. `MenuLink` names no router: it takes an `href`,
  or the app's link through `render`, `<MenuLink render={<Link to="/account" />}>`. `Menu` takes
  `align`, `open` and `onOpenChange`, and opens on any of the four sides.
- `ConfirmDialog` no longer closes itself when its action is pressed: the app closes it in
  `onConfirm`, or holds it `busy` while the work runs. Escape answers it as Cancel, unless it
  is busy. Its action is `primary` unless it is
  given `variant="danger"`. `ConfirmButton` does both, as before.
- `DialogFooter` is the contract's, a dialog's foot holding the caller's own Buttons. The foot of
  a draft's form, `<DialogFooter form={draft}>`, is `DialogFormFooter`. `Dialog` takes
  `disablePointerDismissal`.
- `Popover` opens from the button it is given as `trigger`, and its `aria-label` names the
  popover: `<Popover aria-label="Span" label={shown}>` becomes `<Popover aria-label="Span"
  align="end" trigger={<PopoverPill aria-label="Span" label={shown} />}>`.
- `Select` also takes `placeholder`, a form's `name`, `className`, and `disabled` on an option.
- `TableHead` and `TableCell` start at their column's near side unless given `numeric`, which
  sets a column of figures at its far side in digits of one width: `numeric` goes on the head
  and on every cell of such a column, and a `text-left` an app passed is removed. A column
  that sets no inset is inset as the first, the last or one between is. `Table` takes
  `aria-label` or `aria-labelledby`.
- `Table` shows every row it is given. A table that paged itself past 10 rows is paged by its
  owner: `const { rows, pagination } = usePagedRows(all, 10)` (`./contract/pagination`), the
  table given `rows` and `foot={<Pagination {...pagination} />}`. `PaginationLinks` is in
  `pagination-links`, no longer in `pagination`. A list of one page shows only its count.
  `TableSkeleton` takes no `empty`: an app that gave one shows its `Table`'s `empty` once it
  knows no rows are coming.
- `ScrollArea`'s `page` is `scrollRestoration="page"`; a scroll area given none is left to
  start at the top, and one given `scrollRestoration="own"` keeps its place by its own name.
- `Pagination` offers the choice of a page's size only where it is given `onPageSizeChange`,
  and takes `pageSizes`, `aria-label` and `className`. `PAGE_SIZES` and `PageSize` are the
  contract's, `./contract/pagination`. `Labels` gains `page` and `pageSizeOption`; an app with
  its own labels adds them.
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
  reader where it is given an `aria-label`. A `ScrollArea` that scrolls shows the focus ring
  when the keyboard reaches it.
- An app's frame is the contract's (`docs/contract.md`, What an app does): the frame it wrote
  round its routes (the `h-dvh` row, the column padded round the page, its `<main>`) is
  `<AppShell sidebar={<Sidebar …>…</Sidebar>}>`, and the hand-written phone menu is gone: the
  `Sidebar` draws the narrow window's bar and the panel it opens, from the same places.
  `mobile-nav` is removed with every part of it (`MobileBar`, `BarButton`, `MobileNav` and the
  rest), and the name `Drawer` is the contract's panel from the bottom; the panel from the side
  is `Sheet`. `SIDEBAR_SCRIPT` is the contract's, `./contract/sidebar`, its key and attribute
  unchanged.
  - `Sidebar`: what was `actions` (rows kept apart from the places) is `foot`, and what was
    `foot` (the account) is `account`.
  - `NavLink` names no router: `<NavLink to="/" exact>` is
    `<NavLink render={<Link to="/" activeOptions={{ exact: true }} />}>`, and `search` goes on
    the `Link`. The page one is on is the one marked `aria-current="page"`, as a router's link
    marks it, or `current` on a plain `<a>`.
  - `AccountCard` is `SidebarAccount`, which opens the account's menu itself:
    `<Menu trigger={<AccountCard name avatar />}>…</Menu>` is
    `<SidebarAccount name avatar>…rows…</SidebarAccount>`. `SearchButton` is `SidebarSearch`.
  - `Page`: `tag` is `status`, and `subpages` are links,
    `subpages={<PageLink render={<Link to="/sources" />}>Sources</PageLink>}`.
  - `Section`: `action` is `actions`, and `Retry` is the contract's, `./contract/section`.
  - `Labels` gains `navigation`, `menu` and `skipToContent`, and no longer has `signOut`; an
    app with its own labels adds and removes them.
- `IconButton` and `IconButtonLink` are new, in `icon-button`: a control shown as an icon alone,
  its `label` its name and its tooltip, with a Button's states (`loading`, disabled) and
  `pressed` for a toggle. `laper`'s `ToolbarButton` is drawn as one.
- `Tooltip`, `IconButton`, `IconButtonLink` and `ToolbarButton` take `keys`, the shortcut
  that does what the element does (`keys={['mod', 'K']}`), which the element says to a screen
  reader. `laper`'s tooltips show no keys, as Laper's do not.
- `Kbd` is the contract's, in `kbd`, no longer in `indicator`, and is read out ("Ctrl+K"). Its
  keys are named as `KeyboardEvent.key` names them: `'Escape'` and `'ArrowUp'` where an app wrote
  `'Esc'` and `'↑'`.
- `SearchInput` is the contract's: its `placeholder` may be left out, and it takes `className`
  for its width, in place of the box an app wrapped it in.
- `SettingRow` and `FieldGroup` are the contract's, in `setting-row`, no longer in `field`.
  `label` and `hint` take any node; `missing` is what is said under a required control left
  empty; `inline` says only that the control is small, and whether it stays beside its name on
  a phone is the style's. A `FieldGroup` is Base UI's fieldset: `disabled` turns off every
  control in it.
- `RowList`, `Row`, `RowButton`, `RowLink` and `RowListSkeleton` are the contract's.
  `RowLink` names no router: `<RowLink to="/runs/$id" params={{ id }}>` is
  `<RowLink render={<Link to="/runs/$id" params={{ id }} />}>`, and it works in a `TableRow`
  too. A `Row` takes a `label`, for a fact, or a `control` and its `width`; a fact's row stands
  24px in and its value starts level with its name. `RowButton` is Base UI's Button.
- `PageForm`, `PageFormSkeleton`, `DialogForm`, `DialogFormFooter` and `useDraft` are the
  contract's, `useDraft` from `./contract/form`; it also returns `changed` and `reset`.
  `DialogFormFooter`'s `children` are Save's words, where they are not "Save". Both forms are
  Base UI forms: Save checks every field and focuses the first one wrong, and `onSubmit` is
  called only once all are right. A dialog holding a `DialogForm` is not closed by a press
  outside; Escape still closes it.
- `SearchSelect` is `Combobox`, and its option's type, `SearchOption`, is the contract's
  `ComboboxOption` (`./contract/combobox`). It is a trigger showing the choice, opening a card
  with the search at its head: `placeholder` is what the trigger shows while nothing is
  chosen, and the search's too unless `searchPlaceholder` is given; `hint` is gone. The search
  is emptied on closing (`onSearch('')`). A choice is emptied, by its cross or by Backspace or
  Delete on the trigger, only where the combobox is given `clearable`. The pill is named by its
  `aria-label` alone.
- `NumberInput`, in `input`, is `NumberField`, in `number-field`, and takes what Base UI's
  takes: `decimals={2}` is `format={{ maximumFractionDigits: 2 }} step={0.01}`, and a field
  that took whole numbers by default says so, `format={{ maximumFractionDigits: 0 }}`. A number
  is written as the page's language writes it, 1,234 in English; a field that wrote 1234 says
  `useGrouping: false` in its `format`.
- `CopyField` takes `className`, says what it did through the contract's `useCopy`, and is
  read out with its value.
- Status colours are roles every style defines: `info`, `success`, `warning`, `danger`, and
  `ink-danger` for what is wrong, as text. A page that named `warn` names `warning`
  (`bg-warn` is `bg-warning`), and `danger-fg` is `ink-danger` (`text-danger-fg` is
  `text-ink-danger`). On a light page the warning amber is a step deeper, to be seen where a
  dot stands alone.
- `Labels` gains `numberField`, `increase`, `decrease`, `showPassword`, `choose`, `showing`,
  `previousPages`, `nextPages` and `noneChosen` (how a `Ruler` with nothing chosen is read
  out); an app with its own labels adds them. `perPage` reads "Per page:", and a page's count
  "Showing 1-10 of 23".
- The primitives compile under `exactOptionalPropertyTypes`, and every optional prop takes
  `undefined` as it takes the prop left out, so an app's wrapper may pass on one it was given
  unset.
- An app keeps its own layers inside its root, as Base UI asks: `isolation: isolate` on the
  element it renders into.
- `laper`'s `Row` takes no `index`: a list's rows are there at once, as Laper's are, and only
  cards (`Paper`, `PaneItem`) arrive in turn. `RollingFigure` takes `from`, what it rolls up
  from as it first shows (`'0'` unless given, `'$0.00'` for a sum of money). `SidebarAccount` takes
  a `detail`, a quiet line under the name. `PageFormSkeleton` draws no
  footer until the form is there to save.
- `laper`'s `figure` and `stale` utilities are gone, as no primitive draws with them: a figure
  in running type is `tabular-nums`, at `text-figure` where it is the figure a reader comes
  for, and what is on its way out is faded by the primitive that shows it.
- `laper` is drawn closer to Laper, which a page may notice:
  - Buttons and segmented controls have Laper's squircle corners. The `squircle` utility is
    those 24px corners; the switch's own are `switch-corners`. A loading button keeps its
    words, at half strength, after the spinner, a band of light sweeping it; with no icon it
    widens by the spinner and its gap, as Laper's does.
  - `Tabs` are a segmented track with a sliding thumb.
  - A `Radio` or a `Checkbox` with words is a card as wide as its column; a row of them in a
    `flex` shares the width.
  - `Table` draws no card: it sits on the page, or in a Section given `content="table"`. Its
    cells are grey but the first column's, its rows 64px, and the `table-cell-inset` utility is
    gone.
  - `Textarea` is 3 lines unless given `rows`, filled grey, and is not resized by hand.
  - `CopyButton` is an icon alone, showing a check while what it copied is fresh.
  - `Spinner` is 14, 16 and 32px; the 32px one, alone in a panel, is in the brand.
  - `Tag` is Laper's keycap, edged in its tone, with no dot. `Status` has an 8px dot and words
    in the ink. `Alert`'s title is no longer bold, its line under it grey. `Avatar` is washed in
    colours drawn from the name, its initials white.
  - An action `Menu` is 192px wide. The scrims of a dialog, a sheet and a drawer cover the
    window however far the page is scrolled. `Autocomplete` no longer marks the letters
    matched, and `CopyField` no longer draws its label and shows a link without its scheme.
  - `CopyButton` draws Laper's clipboard, a tick on it once copied. An action menu's rows show
    the hand, and are lit in the dark scheme's own grey. A danger toast's badge is a cross in a
    ring. A `TableSkeleton` rules its last row too.
  - An inline `SettingRow` sets its control level with the top of its name, a long hint
    running on below the two.
  - A `NavButton`'s icon gives way to the chevron under the pointer, as a `NavLink`'s does. A
    `SplitPage`'s panels have Laper's lower header, 43px over its own line. On a phone the
    menu's bar is 56px, its page rows 52px in 14px type, its foot rows 4px apart. A
    `SidebarSearch` is 46px tall, and the command palette's rows 36px.
  - `Paper`'s quiet line stands 8px under its title, and `PaperSkeleton`'s bars are as tall as
    the lines they hold. A `PaneItem` lights faintly under the pointer. A `Section` that could
    not be read offers to read it again with a small button.
  - A `RankKey` is 20.5px tall in plain figures, the ranks not active in Laper's pale grey, their
    number darker on a light page. A `Kbd`'s letters are not spaced out. A `Readout` is on
    the card's colour, its lines at the page's line height.

What is new:

- The contract's role tokens, the names an app's own pages are styled with (`ink`, `line`,
  `page`, `text-caption`), which every style defines. They are `laper`'s names but for
  the status colours above, so a page written on it changes nothing else.
- Every style can be installed into one app beside the others, each registry named in
  `components.json`, and their sheets built together: `data-style` on the root chooses whose
  sheets draw the page, and nothing of one style's sheets shows under another. The components
  are still the ones the app's index names, chosen when it is built.
- The contract's first components, the same in every style: `Button`, `ButtonLink`, `Input`,
  `Field`, `Select`, `Switch`, `Segmented`, `Tooltip`, `Popover`, `Menu`, `Dialog`,
  `ConfirmDialog`, `useToast`, `Avatar`, `Skeleton`, `Checkbox`, `CheckboxGroup`, `RadioGroup`,
  `Tabs`, `Table`, `Pagination`, `Toolbar`, `Tag`, `Status`, `Alert`, `Empty`, `Meter`,
  `Progress`, `Spinner`, `ScrollArea`, `Sheet`, `Drawer`, `NumberField`, `Textarea`,
  `PasswordInput`, `Combobox`, `Autocomplete`, `CopyButton`, `CopyField` and `UiProvider`. What
  shows a state takes one set of tones, `Tone`: `neutral`, `info`, `success`, `warning`, `danger`.
- New in `laper`, drawn in its own manner: `Checkbox`, `CheckboxGroup`, `RadioGroup`, `Tabs`,
  `Alert`, `Empty`, `Progress`, `Sheet`, `Drawer`, `Textarea`, `PasswordInput`, `Autocomplete`
  and `CopyButton`.
- The `wren` style: its tokens and base rules, `Button` and `ButtonLink` (with a `dashed` look,
  `block` and `iconPosition` of its own), `Input` (in three sizes, with a `prefix` and a
  `suffix`), `Field` (in a row or stacked, with `Form` and `FormGroup` around it), `Switch` and
  `Segmented` (each with a small size), `Select` (clearable, in two sizes and two looks),
  `Tooltip` (with a `TooltipGroup`, whose tooltips share one card), `Popover` (which may open
  on hover), `Menu` (with groups, checkbox and radio items and submenus), `Dialog` and
  `ConfirmDialog`, toasts (with a `toast()` for where a hook cannot reach), `Avatar`, `Skeleton` (with the shapes of a text, an avatar and a button), `Checkbox`
  and `RadioGroup`, `Tabs`, `Table`, `Pagination`, `Toolbar` (with a separator), `Tag` (in two
  sizes and two looks), `Status`, `Alert`, `Empty` (in two sizes), `Meter`, `Progress`,
  `Spinner`, `ScrollArea`, `Sheet`, `Drawer`,
  `NumberField` (in the input's sizes), `Textarea` (which may grow with what is typed), `PasswordInput` (in the input's sizes, with a `prefix`),
  `Combobox`, `Autocomplete`, `CopyButton`, `CopyField` (with a `prefix`) and `UiProvider`. `FormGroup` takes an `icon`; `toast()` takes all five tones. It
  brings `motion`, `clsx` and `lucide-react`.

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
