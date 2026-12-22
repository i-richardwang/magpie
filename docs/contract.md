# The contract

Magpie holds more than one style. A style is a whole design language: its tokens, the rules its
components are drawn against, and the components themselves, with their own look and motion.
What the styles share is the contract: for each component every style has, one name, one set
of props, and one behaviour. An app is written against the contract, so the pages it wrote are
drawn by whichever style it installs.

## Layers

| Layer | What it is | Where |
|---|---|---|
| The contract | What every style promises: each shared component's props as a type, the role tokens' names, what has no look at all (the words primitives say, how a failure is explained), and what every style builds the same way on Base UI, as helpers its components are made of | `registry/ui/contract/`, `registry/styles/contract/` |
| A style | How it is drawn and how it moves: stylesheets from one entry, and a component to each of the contract's, taking all the contract says | `registry/styles/<style>/`, `registry/ui/<style>/` |
| The app | Which style draws it, the colours of its own brand over the style's role tokens, and everything that knows its data | its own `src/` |

Beside the types, the contract holds what every style would build the same way on Base UI,
which a style's component is made of rather than writing it again: a part's root as the
contract has it (`ComboboxRoot`, `CommandPaletteRoot`, `RowListRoot`), what a component's
props give Base UI's parts (`splitTextareaProps`, `useOverlayParts`), and the hooks that hold a
behaviour no look changes (`useCalendar`, `useBusyName`, `useConfirmButton`, `useSteadyHeight`).
A style draws around them; what it draws is its own.

What an app calls for itself is the contract's too, the same whichever style draws it: the
scripts in its document's head that restore what its viewer chose before the page paints
(`THEME_SCRIPT`, `SIDEBAR_SCRIPT`, `STYLE_SCRIPT`), the colour scheme and the style chosen
(`setColorScheme`, `useDark`, `loadStyle`, `setStyle`), a form's draft (`useDraft`), an action
under way and what it failed with (`useAction`), a search of the server as it is typed
(`useTypedSearch`), the page a long list shows (`usePagedRows`), and a toast (`useToast`). "The
contract today" lists the components and what goes with each; each file in
`registry/ui/contract/` opens with what it holds.

Under them is machinery no style owns: the build that turns the sources into registries, the
lock that holds an app's installed files to what was built, and the fixture that installs each
style into an app, and every style into one that chooses between them as it runs, and checks it
there.

`registry/` is laid out as it lands under an app's `src/`: `ui/` as `components/ui/`, `styles/`
as `styles/`. So a style's file imports the contract by the same path here and in the app
(`../contract/button`), and nothing is rewritten on the way in.

## What an app does

An app names its style in four places, and nowhere else:

1. **The registry it installs from**, in `components.json`: each style is a registry of its
   own, `public/r/<style>/`, named for it (`@magpie-laper`), and its items carry no style in
   their names (`button`, `styles`, `all`).
2. **Its own index**, `src/components/ui/index.ts`: the list of what it uses, each from the
   style's folder (`export { Button } from './laper/button'`). Its pages import from the index,
   never from a style's folder.
3. **Its stylesheet**, which gains the style's line at install,
   `@import './styles/<style>/index.css'`, after the contract's,
   `@import './styles/contract/roles.css'`, which comes once before every style's.
4. **Its root**, `<html data-style="laper">`: a style's sheets draw nothing outside the root
   that names it.

To be drawn by another style it changes the registry, its index and its root, removes the old
style's `@import` line along with its folders, and installs again, which writes the new one's
line. The type-checker then reports what the app took from the old style alone (below), and
nothing else in its pages changes. What it cannot report is what a style does of its own within
the contract: `laper`'s disabled button shakes when pressed, `wren`'s stays still.

It also keeps its own layers inside its root, as Base UI asks of an app: `isolation: isolate`
on the element it renders into. What floats is portalled to the end of `<body>`, and is then
over the whole page under any style.

The colour scheme is the contract's too: every style follows `color-scheme` on the root, the
system's by default, and `data-theme="light"` or `"dark"` on `<html>` where the app lets its
user choose. An app's theme switch works under any style.

So is its frame: the app writes an `AppShell` round its routes once, with a `Sidebar` of its
places, and a `Page` for each route, and puts `SIDEBAR_SCRIPT` in its document's `<head>` beside
its colour scheme's, so a sidebar left folded is drawn folded from the first paint. The same
places are listed on a narrow window, in the panel the style's bar opens: the app writes no
second menu for a phone.

### More than one style in one app

Every style can be installed into one app beside the others, and their sheets built together:

- **Each is a registry of its own** (`@magpie-laper`, `@magpie-wren`), so `components.json`
  names each the app installs, and its files land in folders of its own
  (`components/ui/<style>/`, `styles/<style>/`). The contract's files are installed once, the
  same from every style.
- **Each style's sheets set nothing outside its root.** The role tokens are declared once, as
  names alone (`styles/contract/roles.css`, which the app imports before every style's sheet,
  never again after one): Tailwind writes a utility for each that reads its variable, and each
  style gives every variable its value on `:root[data-style='<style>']`, its own tokens too.
  Every branch of a base rule must match within that style's document. Every branch assigning
  a token must match the style root itself. The build checks selector lists and nested rules,
  including alternatives inside `:is()` and `:where()`. The same scope applies in named
  sublayers of `base`.
- **What a sheet names for the whole document is one style's.** A utility, a variant, a
  keyframe or a registered property is defined by one style only: the build
  (`scripts/registry.ts`) refuses two styles that define one name. How a style keeps its plain
  classes apart is its own (wren's carry its name, docs/wren.md). A token may be named by more
  than one style, as its value is set on each style's root, but never for a value Tailwind
  keeps for itself (`full`, `none`): `--radius-full` would take `rounded-full` from every
  style, and the build refuses it.

So the attribute on the root chooses which style's sheets draw the page, and nothing of one
style's sheets shows under another. The components drawn are the ones the app's index names
(`export { Button } from './laper/button'`), so the attribute and the index name the same style.

### Choosing as it runs

An app that installs more than one style may let its viewer choose between them as it runs
(`./contract/style`). It writes, beside its index, the list it would have for each style alone
(`index.<style>.ts`), and its index takes the components from the one chosen; here, an app that
installs `laper` and `wren`:

```ts
import { loadStyle } from './contract/style'

export { useDraft } from './contract/form'
export { chosenStyle, offeredStyles, setStyle } from './contract/style'
export const { Button, Dialog, Page } = await loadStyle({
  laper: () => import('./index.laper'),
  wren: () => import('./index.wren'),
})
```

- **One style is fetched.** `loadStyle` takes the style kept for this browser, where the app
  offers it, or else the first given, which the root names in the app's HTML. Each list is a
  separate chunk. Once the import succeeds, the loader sets the root and publishes the
  choice. A failed import leaves the last successful choice available for a retry. If calls
  overlap, only the latest request can publish. An earlier import that completes successfully
  rejects its caller with `AbortError`. The index's top-level `await` needs ES2022 or later.
- **The pages do not change.** Each list gives the contract's components as the contract types
  them (`Style`, `components.ts`). Each installed component contributes its own shared type.
  Installing the loader alone brings only the loader, its storage helper, the type declarations
  and the registry lock with its test. The index exposes a component only if every list declares
  it as a required export. Optional or missing exports stay out of its public type. Pages use
  the shared props of the components they import. What a style has of its own stays out of the
  index; a page that imports it from the style's folder takes that style's code under every
  style.
- **The choice is the browser's,** kept like the colour scheme. `STYLE_SCRIPT` in the
  document's head names it on the root before the page paints. The app's own control offers
  `offeredStyles()`, shows `chosenStyle()` and calls `setStyle(style)`, which keeps the choice
  and starts the page again, drawn by it; what a page holds only in memory goes with it. It
  does nothing, and says so, for the style already drawing the page, one the app does not
  offer, or where the browser keeps nothing. A choice of a style the app no longer offers is
  forgotten as the index loads, the page's ground drawn by none until then.
- **It is made in the browser,** once for each page: an app drawn on a server keeps to one
  style.
- The lock holds the app's lists as its own (`index.<style>.ts`), as it does its index.

An app that keeps to one style needs none of this, and changes nothing.

## Role tokens

An app's own pages are styled with utilities that name a role (`text-ink-2`, `border-line`),
and Tailwind writes no rule for a name it does not know, silently. So the roles a page may
name are the contract's too: every style defines each of these, with the meaning given here
and its own value, and the build refuses a style that leaves one out. Their names are declared
once, in `registry/styles/contract/roles.css`.

| Token | What it is |
|---|---|
| `canvas` | The ground everything is on |
| `page` | What content is laid on over it: a card's ground, a control's |
| `line`, `line-soft` | An edge, and a fainter one |
| `ink`, `ink-2`, `ink-3` | Text, by emphasis: what is read, what is secondary, and what carries nothing that must be read |
| `brand`, `brand-ink` | The one action to take and what is on, and what is written on it. A skin sets these two to give any style an app's own brand |
| `info`, `success`, `warning`, `danger` | A status, as a mark or a fill: news, what is healthy, what to watch, what is destructive or wrong |
| `chart-1`, `chart-2`, `chart-3` | A chart's series, in order, as the style's charts colour them |
| `ink-danger` | What is destructive or wrong, as text |
| `text-micro`, `caption`, `body`, `title`, `heading`, `headline`, `figure`, `hero` | The type scale, by what is set in it: an axis's ticks, small print, running text, a page's title, a section's, a dialog's, the numbers a reader comes for, the one number a page leads with |
| `rounded-xs`, `sm`, `md`, `lg` | Radii, from a mark's to a card's |
| `font-sans`, `font-mono` | The style's faces |

Breakpoints and spacing are Tailwind's own, which no style redefines.

A style has more tokens than these, for its own components (`laper`'s `tray`, `wren`'s
`fill`). A page that names one of those is drawn by that style only, and nothing reports it
when the app switches: an app that means to switch keeps its pages to the table above. A
role enters the contract as a component does, once every style has it.

## Conventions

Every style is built on Base UI, at the one version Magpie pins. Where Base UI has the part, a
style dresses that part and does not write its own: the part's keyboard, focus and
screen-reader behaviour are Base UI's, the same under every style, and what Base UI's
documentation asks of a part is asked here. Where it has none, a style's component is built
with Base UI's own tools for one (`useRender`, `mergeProps`).

The shared Combobox highlights the first option when opened with no selection. Base UI 1.9
implements this with `autoHighlight="always"`. Its public Combobox types expose only the
boolean filtering mode. The shared root owns this dependency, and every style exercises the
open-and-press-Enter interaction in the contract tests.

What the contract says of every component it names:

- **Names** are Base UI's where a component is the part Base UI names: Button, Dialog, Menu,
  Select, Popover, Tooltip, Toast, Switch. Where one part of Base UI's makes more than one
  component, each is named for what it is: Base UI's drawer is the `Sheet` from the side and
  the `Drawer` from the bottom.
- **Looks and sizes** are `variant` and `size`. A size is `sm`, `md` or `lg`; a variant is named
  for what the control is for (`primary`, `danger`), never for how one style draws it.
- **State** is given and reported as Base UI does: `value` and `onValueChange`, `open` and
  `onOpenChange`, `checked` and `onCheckedChange`. `disabled` and `loading` are booleans.
- **A component that dresses one Base UI part** takes what that part takes, less what would
  redraw it (`className`, `style`, `render`).
- **A link is a link.** Base UI's Button is not to be drawn as an `<a>`, which has its own
  meaning to a keyboard and a screen reader, so what takes the viewer elsewhere in a button's
  look is a component of its own, `ButtonLink`: an `<a>`, or the router's link in its place,
  `<ButtonLink render={<Link to="/reports" />}>`. The contract names no router, and in-app
  navigation stays typed as the app's routes are.
- **No contract component needs a router.** Each works in an app that has none, and its
  registry item lists none among its dependencies. What a style adds that uses one (pages
  that are links, a scroller named so the router opens it at its start) is asked for by a prop
  or a component of that style's own.
- **An optional prop takes `undefined`** as it takes the prop left out (`size?: Size |
  undefined`, as React's and Base UI's are written), so a component that wraps one may pass on
  a prop it was itself given unset. A prop handed straight to another library (a router link's
  `search`) is typed as that library types it.
- **An icon is a node** the caller passes; the slot it lands in sizes it.
- **Colours are the source's.** A style draws its original's own values, in both schemes,
  and never deepens one to reach a ratio its original does not.
- **Words** a primitive says for itself come from `Labels` (English unless the app gives its
  own through `UiProvider`), and how a failure is worded is the app's to say (`explain`).
- **`className`**, where the contract lets it through, places the component in a layout (a
  width, a margin), and a size it is given there wins over the component's own. It is not for
  restyling: a look a page needs is a look the style grows.
- **A component's spacing is its own.** Since a page may only place it, a component looks right
  with nothing added where it is used: the room inside its box, how far its words stand from
  its edges, and where the words under a heading start are the style's, drawn as its original's
  product uses it, not as its library's bare demo.
- **Reduced motion.** Under `prefers-reduced-motion: reduce` nothing moves except what shows
  work under way (a spinner, a busy bar): a transition or an animation ends at once, where it
  was going, and so does a movement a style drives from script (a spring).
- **Typing through an input method** (a pinyin or a kana keyboard): a key a field acts on, Enter
  or Escape, is acted on only once the word being composed is committed (`composing`, in
  `typing.ts`), and a field whose caller acts on each change is told only what was committed
  (`useCommittedText`), as Base UI's Combobox keeps its own input.
- **Escape belongs to the innermost thing that acts on it.** A field that takes an Escape (a
  SearchInput or an Autocomplete it empties) leaves the popup round it open: a Dialog, a Sheet,
  a Drawer, a Popover and a Menu let an Escape something in them held back go by
  (`innermostEscape`), and the next one closes them. A disabled control the keyboard still
  reaches holds back every key and acts on none, so an Escape pressed on it closes the popup.
- **The focus always has somewhere to go.** A Dialog takes the focus itself as it opens, as a
  Sheet and a Drawer do, so no control in it is lit by opening it (a ConfirmDialog gives it to
  Cancel). As a popup closes, the focus goes back to what opened it, unless it has moved on
  outside the popup meanwhile, or Base UI gives nothing back on purpose (a press outside, on a
  browser that would scroll the page to the trigger). Where what opened it has gone from the
  page (a row deleted from its own menu, the menu a confirm was asked from) or can no longer
  take it (a bar a wider window hides), it goes to the nearest control left where that was, the
  one the next Tab would have reached, or else the one before, and past the popup it was in,
  where that popup's would (`useFinalFocus`). A control that leaves the page while it holds the
  focus hands it on (`useHandFocus`, in `focus.ts`): a form's Reset to Save, a Section's retry
  to its title. What the keyboard reaches in a row that scrolls is brought wholly into view
  (`focusIntoView`).
- **A tooltip opens for the reader who went to it**: as the pointer rests on what it describes,
  or as the keys move the focus there (Tab, or the arrows, Home and End in a toolbar, a group or
  a menu bar). A focus given to it otherwise shows the ring alone: back as a popup closes, left
  where a press put it, back as the window returns, or put there by a script
  (`useTooltipParts`, in `tooltip.ts`). The reader has just used that control, and its words
  would cover what is next to it and take the next Escape. Moving away and back, or the pointer
  resting on it, opens it as ever.
- **A page's shortcut acts on keys nothing else took** (`useShortcut`): none composed by an
  input method, none whose default what has the focus already held back (an editor's own
  Mod+K), a key held down once, a key alone with no modifier not where it would be typed (a `/`
  in a text area), and none while a modal is open over the page, whose keys they are then.
- **What a hook holds belongs to what it describes.** A hook holding state of one record or one
  list takes its identity (the option `key`, as React's names what is drawn) and starts again
  when it changes (`useDraft`, `usePagedRows`); a page asked for is held to the pages there are;
  and an answer is kept against the question it answers (`useTypedSearch`: what was found last
  stays while the next question is on its way, and a question that could not be answered is
  reported, as a Section's `failure` takes it, never answered with what an earlier one found).
- **One frame round what is held** (`frame.ts`). The surface that holds content draws its edge, and
  nothing inside it draws another. Open ground is the page's canvas and the body of a Dialog, a
  Sheet or a Drawer; a framed surface is a Section's card, a Card and a Table's rows, which mark
  the element what they hold stands in (`data-frame`: `rows` where it runs to the edges, `inset`
  where it stands inside padding), as an app's own surface does with `frame()`. A component that
  would draw a frame of its own draws its frameless form wherever it stands inside one, read from
  the page with nothing passed (an Alert a band, a Section a titled group, a choice in a frame of
  rows its plain mark), each style in its own language. What stands directly in a frame of rows
  is a row of it, whatever it is (a band, a titled group, a RowList, an app's own row), and the
  frame rules each from the one before it in the style's own rule for rows, drawn at its head:
  any two meet on one rule, none is drawn at the frame's ends, and none of them draws one of its
  own there. What stands directly in a frame of rows takes its corners too, where it stands at
  its head or its foot (not over room the frame keeps there, `data-room`), so its light and its
  ring keep inside them; so an app puts no box of its own between a frame and what it holds.
  What such a box would be for, the component does: a Section fades what it holds while that is
  read again, and keeps its height across a switch (`refreshing`, `view`). A table's rows are
  the table's to rule. A Card is one of a few to open between and stays a frame of its own, so
  Cards stand on open ground or in a figure, never among a frame's rows. A popup is portalled to
  the end of the document, so it stands on ground of its own whatever opened it. A box that
  stays a box (an image, a chart's area, code) is rounded `--box-radius`: the style's radius on
  open ground, and inside a frame concentric with its corner, `max(4px, the corner less how far
  in the box stands)`. `--frame-inset` is how far in from a frame's edges what it holds stands:
  a frameless form standing directly in the frame, not inside something else in it, reaches back
  through it to the edges, and an app's own surface that pads what it holds sets it to that
  padding.
- **Words given more than their room are never lost** (`Truncate`, in `truncate.tsx`). What
  they are decides how they give way:
  - *A name, a title or a label wraps*, over as many lines as it takes: a page's, a panel's, a
    dialog's or a section's title, a field's label, a choice's label (a Checkbox's, a Radio's, a
    row of the list a Select, a Combobox or an Autocomplete opens, a Menu's, a command's, each
    with the line under it), a fact's name in a RowList, a side panel entry's name, the name
    heading the account's menu. A name heading a row keeps its room, and what stands beside it
    gives way first: a PaneItem's figure goes under it before the name would break a word or
    keep less than five characters (`5ic`); a fact's value goes under its name where the row has
    no room for it beside the name's column; a table's other columns keep their widths while
    the name's column fills what is left, and the table, laid out by its columns' widths or from
    what it holds (where the browser cannot size a box by what it holds, the name's column
    alone), scrolls before that column is narrower than eight characters, or twelve where
    nothing can hover and the name wraps whole. Only where the row itself is narrower does a
    name have less, and it still wraps.
  - *Words in a dense line are cut* with an ellipsis where they run past it, and shown whole on
    demand: a place in the sidebar, the account's name and detail, the choice shown in a
    Select's, a Combobox's or a DatePicker's trigger and in a pill, a segment's label, a tab's
    and a sub-page's name, a Status's and a Tag's words (the mark kept whole), a legend's name,
    a table's cell in a table laid out by its columns' widths, a side panel entry's quiet line,
    a card's title (after two lines) and quiet line, a file's name in a DropZone. The style's
    own Tooltip shows them whole, never a native `title`, and only while they are cut, which is
    measured as it would open (`scrollWidth`, or `scrollHeight` for words given lines), so
    nothing watches each one's size. It opens as the pointer rests on the words, or on the
    control, card, entry or row they are in, and as a control there (a link among the words)
    takes the keyboard's focus. The words are in the page whole and read once: the tooltip
    describes nothing (no `aria-describedby`), and no plain text is made a stop for Tab. A
    tooltip opening never marks its control open (`data-popup-open`), which stays what the
    control's own popup says.
  - *What is typed on one line, and a field's placeholder,* are cut with an ellipsis where they
    run past the field: the placeholder wherever the caret is, what is typed while the focus is
    elsewhere, scrolling under the caret while it is in. The room a field keeps beside them is
    only what can stand there at once, so neither stops short of a blank.
  - *Long passages* would be clamped behind a "show more". No component of the library holds
    one, so none does: a passage an app sets is the app's to clamp.
  - Where nothing can hover (`(hover: none)`) there is no tooltip, so words that stand alone
    wrap whole in place of being cut, and so do the words of a control that leads nowhere and
    opens nothing (a column's sort, a legend's toggle, a copy), which grows a line for them.
    Words in a control that leads or opens keep its line, and are seen whole where it leads or
    in what it opens: a place's page, a Select's list, the account's menu, headed by the
    account's name. A table's words wrap at their spaces: a column laid out from what it holds
    keeps room for its longest word, and the table scrolls sideways before a word breaks; only a
    word longer than a column given its width breaks. A segment's track is one line wherever it
    is, so its labels are the app's to keep short; one cut is still read whole, as its option's
    name. A placeholder is the app's to keep short too: it is a hint, never the field's only
    name, which its label gives.

## What a style may add

A style takes everything the contract says, and may take more:

- a look, a size or a prop of its own on a contract component (`laper`'s and `cromma`'s `pill`
  button; `laper2`'s and `wren`'s `dashed` button and small switch; `wren`'s `block`);
- components of its own, which the contract does not name.

An app that uses these is tied to that style in those places, and the type-checker names each
one when the app switches. What every style gives the same way moves into the contract. `laper`
is drawn as Laper was before its redesign and takes nothing Laper did not have then, so what the
others all give beyond it (an icon after a Button's words) stays each one's own.

A style may not ask for a prop the contract does not have, nor give a contract prop another
meaning.

## How a style is held to it

1. **By its types.** `styles/<style>.ts` exports the shared components from their defining
   modules. `styles/index.ts` checks each list against the contract. Each component must accept
   the shared props and name every prop the contract defines. The build refuses a style that is
   not listed, and one that keeps a component in a file of another name than the others'
   (`shell.tsx`), as an app switches by its index naming another style's folder and nothing
   else.
2. **By its behaviour.** The tests beside the contract (`registry/ui/contract/*.test.{ts,tsx}`)
   run those of a component once for each style in that list: what a press does, what
   `disabled` and `loading` refuse, where focus stays, that a link is a link. What the contract
   does itself, the same under every style (a stored choice, a search's pause), is tested once.
3. **Installed.** `bun run fixture` installs the theme helpers and the runtime loader independently.
   A Button-only app checks the public props of its runtime index. Full apps cover each style's
   own components (`src/own/<style>.tsx`) and all styles installed together with runtime
   selection. Every configuration type-checks, alone and beside the types of a Cloudflare
   Worker, which declare an `Element` of their own over the page's, runs its lock tests and
   builds.
4. **By its lock.** Each style writes the SHA-256 of every file it installs, the contract's
   among them, and the test an app runs holds its files to the locks of the styles it has.
5. **By its geometry.** `bun run geometry` (`scripts/geometry.ts`) builds the workbench and
   opens every page of every style in Chromium through Playwright, 1440px and 390px wide, light
   and dark, with reduced motion and the page's clock held still. As each page rests
   (`scripts/probe.ts`), no words may stand past their box or be cut off by it, unless it
   scrolls them, or cuts them with an ellipsis and shows them whole on demand; no box in the
   flow may stand out of what lays it out; no two neighbours may be drawn over each other; and
   no item of a row that scrolls sideways may be squashed in place of the row scrolling.
   Pointing at an item of a group one of which is chosen (a tab, an option, a toggle, a place in
   the sidebar) may not draw it as the chosen one is, nor take the chosen look from the chosen
   one, read off the pixels (`scripts/looks.ts`): where the chosen one is told by its fill, in
   that fill, whatever its words' weight. At a phone's width a frame's sidebar is the menu its
   bar opens, which is opened and held to the same. In light, the keyboard then walks each page,
   and the mark of focus on every stop must be the style's own and whole: nothing that holds the
   control may cut it off, at its edges or at its rounded corners, the window last (`probe.ts`
   finds the mark where it is drawn, on the control or round it). No page may be wider than its
   window. Wherever a page gives a component a `className`, no class of the component's own on
   the element that class lands on may set a width or a height, or their bounds, where a
   caller's utility could not beat it (`scripts/yields.ts`). Then it measures what a change of
   state must leave in place (`scripts/invariants.ts`): a Segmented as wide as its block,
   narrowed past its labels, each option then as wide as its row shows; a Button's box but in
   laper, and every style's IconButton's, as they start and stop work; Pagination's
   controls from the first page to a middle one and the last; a SearchInput's and an
   Autocomplete's width, empty, focused, typed and searching, with keys or without; the rows of
   a table, one height whatever they hold; and the name of a Field laid out in a row and of a
   SettingRow, where it stands as an error comes. A failure names the style, the window, the
   scheme, the page and its demo, the element, and by how many pixels. It measures in Chromium
   alone: what WebKit or Firefox lays out otherwise goes unchecked. Run it before a change that
   moves anything on a page; CI runs it after the fixture, its browser installed once and kept
   (`bunx playwright install --only-shell chromium` on a machine of your own).
6. **By its motion.** A still and a box's numbers show where things rest, not how they get
   there. `bun run motion` (`scripts/motion.ts`) builds the workbench and opens every page of
   every style in Chrome itself, drawing with the GPU as a person's browser does, with motion on
   and the page's clock running. It presses what changes a demo (what discloses, a tab, a radio,
   a switch, a checkbox, a summary, what toggles, and on the pages that open things with a plain
   button, its buttons), and folds and opens the frame's sidebar at four widths of the window,
   and reads where every element is drawn after each frame for as long as a motion lasts.
   Nothing drawn may go back on itself further than a spring settles, nor leap in one frame to
   where it then glides on from, and the page may not go three frames without drawing
   (`scripts/paths.ts`). What loops for ever, what is drawn turned, what is not seen while it
   moves (faded to nothing, hidden, or cut off whole by what holds it), and a box that draws
   nothing of its own are passed over; what stands in a demo is placed from the demo's corner,
   as the demo is the window it is shown in; and the time the check spends reading a frame is
   not counted to the page. A failure names the style, the window, the page, what was pressed,
   the element, and how it moved. It needs Google Chrome installed, as Playwright's own headless
   shell skips frames, so it is run by hand before a change that moves anything, not in CI.
7. **By eye.** A check finds only what it was written for, so a change that moves anything on a
   page is looked at before it is merged. `bun run compare` (`scripts/compare.ts`) shoots every
   page of two versions, `main` and the working tree unless told others, at both widths in both
   schemes, and writes a report of each page that changed: as it was, as it is, and what
   changed, the page changed most first. A change is done when none of these shows anywhere it
   reaches, at rest, under the pointer, with the focus and chosen, at 1440 and 390 wide, light
   and dark:
   - neighbours drawn over each other, or words out of their box, clipped or under another's;
   - a row's items squashed where the row should scroll;
   - what should line up off by more than a pixel, or a box's spacing uneven for no reason;
   - hover that looks chosen;
   - a ring cut off;
   - what moves jumping, going back on itself or stuttering, looked at a frame at a time, as a
     still cannot show it.

   A demo's case is held to this as an app's page is: a case made to strain a component and
   showing it broken shows the component broken. Whoever looks did not make the change, and
   looks at whole pages, at their real size, beside what the style copies.

## The contract today

What each style adds is what it takes beyond the contract, props and components, which ties an
app that uses them to that style and which the type-checker names when it switches. The last
column is what a style does of its own within the contract, which no type reports.

| Contract | What it settles | `cromma` adds | `laper` adds | `laper2` adds | `wren` adds | Of each style's own |
|---|---|---|---|---|---|---|
| `AppShell`, `Sidebar`, `NavLink`, `NavButton`, `SidebarSearch`, `SidebarAccount` (`shell.ts`, `sidebar.ts`, `resize-edge.ts`) | The frame of an app, round its routes: the page as the `main` landmark, a link that skips to it as the first stop for Tab, and the sidebar as the navigation landmark: `logo`, `search` (a SidebarSearch, naming Cmd+K and Ctrl+K), the places as `children`, the `foot`'s rows, and the `account` (a SidebarAccount: `name`, `avatar`, `detail`, its menu's rows). A place is an `<a>`, or the router's link through `render`, and the one a viewer is on is marked `aria-current="page"` (`current` on a plain one); a NavButton acts. The sidebar folds from its button, which says whether it is open, and opens folded where it was left folded (`SIDEBAR_SCRIPT` in the document's head). Where a style folds it on Mod+[ as well (`useSidebarFoldKey`), the keys are heard wherever the focus is but in a field, and not while the window is narrow; where a style lets it be made wider or narrower by its edge (`useResizeEdge`), the width it was made is kept for the next visit too. On a narrow window a bar's button (`Labels.menu`) opens the same rows in a panel, a dialog named `Labels.navigation`, which a row pressed or a choice in the account's menu closes, and its close button gives the focus back. The panel is there only while the window is narrow: a window made wide closes it, and made narrow again leaves it shut | | | | | `cromma`: folds to its rail of icons, from its button or Mod+[, and is made 220 to 520px wide by dragging its edge; the account at its foot; its search shows its keys; the bar below 768px, its panel from the left. `laper`: folds to its icons; the account at its foot; its search shows its keys; the bar below 768px, its panel over the whole screen. `laper2`: folds to its rail of icons, from its button or Mod+[, and is made 208 to 324px wide by dragging its edge; the account at its foot; its search shows its keys; the bar below 768px, its panel from the left. `wren`: folds out of sight, opened again from the page's corner or Mod+[, and is made 240 to 400px wide by dragging its edge; the account heads it in the logo's place where one is given (the logo in the narrow bar); its search shows no keys; the bar below 992px, its panel from the left |
| `Page`, `PageLink` (`page.ts`) | A page in the frame: its `title`, the one `h1`; its `status` beside it; `actions` acting on all of it; its `subpages`, PageLinks listed as a navigation landmark named by the title, the one in view marked as a NavLink is; and what it holds, scrolling under the header under a name of its own (`useScrollName`), so each page opens at its top | | | | |  |
| `SplitPage`, `PanelEmpty` (`split-page.ts`, `resize-edge.ts`) | A page in two panels, standing in an AppShell as its page: `main` and `side` (`title`, `actions`, `children`), the main title the page's one `h1` and the side's an `h2`, each a region named by its title that scrolls by itself, under a name of its own as a Page's content does; where the style finds too little room beside the main panel (in the frame or in the page, as each style's own says), the side panel comes after it. The main panel's content keeps the style's gutter, and the side panel's entries run to its edges, its header's words lined up with its entries': beside the main panel at an inset of its own, under it at the page's gutter, as the main panel's words are. PanelEmpty is the line a panel says while it has nothing. Where a style lets the side panel be made wider or narrower by its edge, the width it was made is kept for the next visit (`useSidePanelWidth`, `setSidePanelWidth`), and held while the page is open: read as the first SplitPage is drawn, and changed only where it is made, in this tab or another of the app's | | | | | `cromma`: two panes 6px apart, the side one made 220 to 520px wide by dragging its edge; stacked on a frame under 1024px. `laper`: Community's panels, 8px apart and not resized; side by side once the frame is 64rem wide, as Laper's once its window is. `laper2`: Laper's page beside its inspector, two cards 8px apart, the side one a ticket made 240 to 400px wide by dragging its edge; stacked on a frame under 1024px, as Laper's on a window as narrow, the side ticket whole after the main card. `wren`: the side panel at the card's end, made 300 to 600px wide by dragging its edge; stacked where the page is under 620px, the main panel's least and the side's |
| `Section`, `SectionEmpty` (`section.ts`) | The container content is grouped in: `title` (a heading naming it as a region: an `h2`, and a level below the Section round it inside one, down to `h6`; the body of a Dialog, a Sheet or a Drawer starts again at `h2`), `description`, `actions`, `variant="danger"`, and what it holds (`content`: `rows`, `figure`, `table`). Given `failure` (`Retry`), it says it could not be read (`Labels.readFailed`) in place of what it holds, with the one button that reads it again (`Labels.retry`), busy while it does; once it is read, the focus that button held goes to the title. While what it holds is read again (`refreshing`), that stays, in use, faded to 60% after a beat, so an answer that comes at once fades nothing, and the card says it is busy (`aria-busy`). Across a change of `view`, which names what a switch has it show, the card stays as tall as it was, until the room that leaves is out of view. SectionEmpty is the line it says where it has nothing. Its card is a framed surface (Frames); inside another frame a Section is a titled group, its title and line over a rule and what it holds, with no tray or card, and standing directly in the frame it runs out to the frame's edges, so its title and rows stand as far in as the frame's own | | | | | `laper`: a danger section titled in ink, as Laper's Danger Zone. `cromma`, `laper2`, `wren`: titled in `ink-danger` |
| `RowList`, `Row`, `RowButton`, `RowLink`, `RowListSkeleton` (`row-list.tsx`) | The rows of a list in a Section's card: a list to assistive technology, an `<ol>` where `ordered`, saying `empty` (as a SectionEmpty) while there are none. A Row holds what the caller lays in it, a fact (`label`), its value under its name where the row has no room for it beside the name's column, or a name with a `control` (placed by its `width` and `inline` as a SettingRow's). A RowButton (Base UI's Button) or a RowLink (an `<a>`, or the router's link through `render`) is the one way into what a row opens, its hit area stretched over the row, a TableRow's too. While it has the keyboard, the row it opens is ringed inside the row's edge at the row's corners: a list's first and last row, and a table's last, take the corners of a card they stand flush in, and none where what holds them pads them. A table's row wider than its frame is ringed as far as it shows, all four sides in sight, over the shade at the frame's sides. The skeleton is `rows` such rows, hidden from assistive technology | | `className` on Row and RowButton, `rowClassName` on the skeleton | | | `cromma`: `width` is one column. `wren`: `width` is one column |
| `Card`, `CardGrid`, `CardLink`, `CardSkeleton` (`card.ts`) | Cards side by side, a list: a card's `title` (an `h3`), `description` and what it holds; `unavailable` (`reason`, `action`) said in its place where it cannot show what it stands for. A CardLink given as the title opens the card's page, an `<a>` or the router's link through `render`, its hit area the whole card. A CardSkeleton holds a card's place, hidden from assistive technology. A card is a framed surface (Frames), what it holds standing in its frame, and is one wherever it stands: Cards stand on open ground or in a figure, never among a frame's rows | `Ticket`, `TicketLink`, `TicketPiece`, `TicketFigures`: CrommaCode's session, a band in a colour over torn pieces | | | `icon` on Card | `cromma`: torn paper, in columns at least 240px wide; a linked card's edge is a step darker under the pointer. `laper`: the paper card, 180px wide and at least A4 tall; a linked card grows and its sheets fan out, one that opens nothing stays still; the cards rise in turn. `laper2`: Laper's AppleCard, in columns at least 240px wide; a linked card swells under the pointer and gives as it is pressed. `wren`: columns at least 280px wide; a linked card's arrow leans toward its page |
| `PaneList`, `PaneItem`, `PaneLink` (`pane-list.ts`) | A side panel's entries, a list: an entry's `avatar` before its title (an Avatar or an icon, drawn only), its `title` (an `h3`), `description`, what it holds and `unavailable`, as a Card's. A PaneLink given as the title opens what the entry stands for, and `current` marks the one open (`aria-current="page"`), as a router's link marks it | | `rank` on PaneItem | | | `cromma`: CrommaCode's settings pages, the avatar in its slot and what an entry holds at the row's end, the open entry on the fill of the current place; an entry that opens nothing is not lit. `laper`: Laper's leaderboard row, the rank then a 44px ringed avatar, the open entry an inset rounded fill. `laper2`: Laper's nav rows, the avatar in its slot and what an entry holds at the row's end, the open entry a raised plaque. `wren`: the list's rows, the avatar in its slot and what an entry holds at the row's end; an entry that opens nothing is not lit |
| `Button` (`button.ts`, `busy.ts`) | Base UI's Button, with `variant` (`primary`, `secondary`, `ghost`, `danger`), `size`, `icon` and `loading`, which keeps focus on the button and is said in its name ("Save in progress"). Disabled, it stays in the Tab order and under the pointer, is said to be unavailable (`aria-disabled`), and a press does nothing, as while loading | `size="pill"`, `iconPosition` | `variant="pill"` | `variant` (`pill`, `dashed`), `iconPosition` | `variant="dashed"`, `block`, `iconPosition` | `laper`, `laper2`: a disabled button shakes when pressed |
| `ButtonLink` (`button.ts`) | A link in a button's `variant` and `size`: an `<a>`, or the router's link through `render` | `size="pill"` | `variant="pill"` | `variant` (`pill`, `dashed`) | `variant="dashed"`, `block` |  |
| `IconButton`, `IconButtonLink` (`icon-button.ts`) | A control shown as an icon alone, with a tooltip saying what it does: `label` (its name and its tooltip), `icon`, `size`, `side` and `keys` (its tooltip's). The button is Base UI's Button and keeps a Button's states: disabled or `loading` it stays in the Tab order, is said to be unavailable, and a press does nothing; `loading` is said in its name; `pressed` makes it a toggle (`aria-pressed`). The link is an `<a>`, or the router's link through `render` | | | | `lit`, drawn on as a pressed toggle is without being one (a copy just made); `glass`, on a blur of what runs on under it | `laper`, `laper2`: a toggle that is on is drawn in the brand |
| `Kbd` (`kbd.ts`) | The keys a shortcut is pressed with, `keys`, by `KeyboardEvent.key`'s names, `mod` being Cmd on an Apple keyboard and Ctrl elsewhere: a `<kbd>` read out as the keys' names joined by "+", what draws them hidden. `useShortcut` hears them as a page's shortcut, on the keys nothing else took (Conventions) | | | `compact` (the keys in one cap), `plain` (in plain type) | `compact` (the keys in one cap), `variant` (`filled`, `borderless`) | `cromma`: names in words, joined by a plus, in one cap. `laper`: names in words, arrows as signs, each key its etched cap. `laper2`: as `laper`, or the keys as one word, in one cap (`compact`) or in plain type (`plain`). `wren`: the symbols on an Apple keyboard, words elsewhere |
| `Input` (`input.ts`) | Base UI's Input: `value`, `defaultValue`, `onValueChange`, and an `<input>`'s own; it takes part in the Base UI field it is in | | | `size` (`sm`, `md`, `lg`) | `size`, `prefix`, `suffix` |  |
| `Field` (`field.tsx`) | Base UI's field around one control: `label`, `hint`, `error`, and the field's own `name`, `disabled`, `validate`, `validationMode`. It checks the control as it is left (unless `validationMode` says otherwise) and clears the error once the value is put right. Whatever finds the value wrong (`error`, the form's errors for its `name`, the browser's constraints, `validate`) marks the control invalid, and its message is shown under the control and read out as its description, after the hint, which stays. A press on the label focuses the control and does nothing else: a select does not open, a switch does not flip, a checkbox is not ticked | | | | `layout`, `required`, `labelHidden`, `fieldset` |  |
| `SettingRow`, `FieldGroup` (`setting-row.tsx`) | A setting in a Section's card, on Base UI's field as a Field is: its `label` and `hint` name and describe its one control, and a press on the name focuses the control and presses nothing. `missing` is what is said under a required control left empty once it is checked; the caller's `error` comes first. `width` names the kind of control (`input`, `select`, `segmented`); `inline` sets a small control at the row's end, at its own size unless given a `width`. A FieldGroup is Base UI's fieldset round the settings saved together, which `disabled` turns off as a whole | | | | | `cromma`: every row stacks below 576px but an inline control given no `width`, and `width` is one column. `laper`: an inline control stays beside its name on the narrowest card. `laper2`: every row stacks below 576px. `wren`: every row stacks below 576px, and `width` is one column |
| `Select` (`select.ts`) | Base UI's select over `options` (`value`, `label`, `disabled`): `value`, `defaultValue`, `onValueChange`, `placeholder`, `disabled`, a form's `name`, and `size` (`sm`, `md`). String and numeric choices retain their type through `onValueChange`. A `null` option stands for none. Its list is modal while open, as Base UI has it: a press outside only closes it; Escape closes it with nothing changed | `variant` (`key`, `quiet`) | `variant` (`field`, `pill`, `compact`), `loading` | `variant` (`field`, `pill`, `compact`), `loading` | `variant` (`field`, `ghost`), `clearable` |  |
| `Switch` (`switch.ts`) | Base UI's switch: `checked`, `defaultChecked`, `onCheckedChange`, `disabled`, a form's `name` | | | `size` (`sm`, `md`) | `size` (`sm`, `md`) |  |
| `Segmented` (`segmented.ts`) | One choice of a few, always one chosen, on Base UI's radio group: `aria-label`, `value`, `onValueChange`, `options` (`value`, `label`, `icon`, `disabled`), `block`. Its track is one line, never wider than what holds it: its labels are the app's to keep short, and one longer than its share is cut, shown whole on demand and read whole as its option's name, but never below about five characters (`5ic`, or the whole label where shorter): where the options do not fit even so, the track scrolls sideways as Tabs' does (marked `data-overflows` while its options, laid out without the mark, run past it, measured with the mark taken off), each option then taking its whole label, cut only where it is wider than the row | `size` (`sm`, `md`) | | `size` (`sm`, `md`) | `size` (`sm`, `md`) |  |
| `ToggleGroup`, `Toggle` (`toggle-group.ts`) | A few toggles as one control on Base UI's ToggleGroup: `aria-label`, `value` (what is on), `onValueChange`, `multiple`, `disabled`; a Toggle's `value`, `label`, `icon`, `disabled`. Without `multiple` at most one is on, and pressing it leaves none: a choice always made is a Segmented. Wider than its place, it scrolls sideways as Tabs' does | `variant` (`pills`, `chips`) | | `variant` (`bar`, `segmented`) | `variant` (`outlined`, `borderless`, `segmented`), `size` (`sm`, `md`) | `cromma`: filled pills, or CrommaCode's board's edged chips (`variant="chips"`). `laper`: the editor's format bar, a pill whose on toggle has a mark sliding under it. `laper2`: the same format bar, or Laper's filter chips in a sunken well (`variant="segmented"`). `wren`: filled toggles in an outlined row |
| `Tooltip` (`tooltip.ts`) | Base UI's tooltip on the one element it describes, which keeps its own name: `content`, `side` (a `Side`, `placement.ts`), and `keys`, the shortcut that does what the element does, which the element says (`aria-keyshortcuts`, from `keyShortcuts` in `kbd.ts`). It opens as the pointer rests on the element, or at once as the keys move the focus to it; a focus given to it any other way shows its ring alone (`useTooltipParts`) | | | | `TooltipGroup`, whose tooltips share one card that glides between them | Every style groups the tooltips under `UiProvider`, so one opened soon after another closes skips the wait. `laper` waits Base UI's 600ms and skips it within 300ms of the last, and shows no keys, as Laper's never did; `cromma` waits and skips the same, and shows the keys after the words in plain type; `laper2` waits and skips the same, and shows the keys after the words in one cap; `wren` waits 400ms, and shows the keys after the words in one cap |
| `Truncate` (`truncate.tsx`) | Words given a line, or `lines`, and cut short where they run past them, shown whole in the style's tooltip only while they are cut, measured as it would open, the card standing, across, over the first cut words that show (a row's name may be scrolled out of its frame) and, down, clear of what it opens from (a field, a row, an entry, a card), at the style's offset, as the pointer rests on them or as the keys move the focus to a control round them (`useTooltipParts`); no description, no stop for Tab, and, where nothing can hover, words wrap whole but in a control that leads or opens (the convention above). The style's own components draw their dense lines with it; an app's words in a cell beside another mark use it as well, in a row with the mark, the mark beside the cut words and not in them. A link that is all of a Truncate's words (`<Truncate><TextLink>`) is cut in itself: its ellipsis is in the link's colour, and its ring is whole | | | | | `laper` shows them on its tooltip's card with the arrow, one line to each Truncate cut, after Base UI's 600ms, as `cromma` and `laper2` do on their own; `wren` on its own card, after its 400ms |
| `Popover` (`popover.ts`) | Base UI's popover: the `trigger` button, what it holds as `children`, its name (`aria-label`), `side` and `align` (a `Side` and an `Align`, `placement.ts`; without `align`, the style's original's own), `open`, `onOpenChange` | | `PopoverPill`, a header's pill to open it from | `PopoverPill`, a header's pill to open it from | `openOnHover` | `cromma`: at the trigger's end, a line over the buttons it ends in. `laper`: at the trigger's end. `laper2`: centred, what it holds in bands with a line between each two. `wren`: centred |
| `Menu`, `MenuItem`, `MenuLink`, `MenuSeparator` (`menu.ts`) | Base UI's menu, composed: the `trigger` button, `side` and `align` (as a Popover's), `open`, `onOpenChange`; an item's `icon`, `variant` (`action`, `danger`), `disabled`; a link that is an `<a>`, or the router's through `render`. It is modal while open, as Base UI has it: a press outside only closes it | `MenuGroup`, `MenuCheckboxItem`, `MenuRadioGroup`, `MenuRadioItem`, `Submenu` | `kind`, `MenuHeader` | `kind`, `MenuHeader`, `MenuGroup`, `MenuCheckboxItem`, `MenuRadioGroup`, `MenuRadioItem`, `Submenu` | `MenuGroup`, `MenuCheckboxItem`, `MenuRadioGroup`, `MenuRadioItem`, `Submenu` | `cromma`: a `variant="danger"` row in `ink-danger`. `laper`: a `variant="danger"` row drawn as any other, as Laper's Delete. `laper2`: in `ink-danger`. `wren`: in red |
| `Dialog`, `DialogBody`, `DialogFooter` (`dialog.tsx`, `overlay.ts`) | Base UI's dialog, controlled, as every overlay is: `open`, `onOpenChange`, `onClosed`, `title`, `description`, `size` (`md`, `lg`), `busy`, `disablePointerDismissal`. It takes the focus itself as it opens, as a Sheet and a Drawer do. Escape, its close button and a press outside close it, unless it is busy; a press outside does not under `disablePointerDismissal`, and leaves the focus where it was. The footer holds the caller's Buttons; the body is reached by the keyboard, with its ring, while it scrolls | | | | | `wren`: a refused press outside shakes the panel |
| `PageForm`, `PageFormSkeleton`, `DialogForm`, `DialogFormFooter`, `useDraft` (`form.tsx`) | A draft of plain data compared by field values and array order (`useDraft`: `changed`, `reset`), in a Base UI form, which checks its fields on Save and focuses the first one wrong. `useDraft` is the draft of one record, named by `key` (its id): given another, the draft starts again from `initial`, which is read only then. Save (`Labels.save`, or DialogFormFooter's `children`) is ready once the draft has changed (or is new, until it is saved), its required fields are filled and nothing is pending; only one save or secondary action may run at a time, and one run on a record's draft changes nothing of another's. Edits made during a save stay in the draft, and Reset returns to the last successful submission. Once an action has succeeded and `leave` has followed it (closing its dialog), the form admits nothing more and Save is not ready until the draft changes, so nothing runs twice while the dialog closes, and a draft held beyond its dialog saves again once it is edited. A save is confirmed by a toast (`done`), and a failure is said as an alert, in the app's words (`explain`) or the `failed` it is given. A dialog holding a DialogForm is not closed by a press outside; Escape still closes it | | | | An unsaved-changes note and Reset (`Labels.unsavedChanges`, `Labels.reset`); Cancel in DialogFormFooter; `Form`, `FormGroup` |  |
| `ContextMenu` (`context-menu.ts`) | Base UI's context menu: a right click or a long press on `children` opens `menu`, a Menu's rows, at the pointer; `disabled`, `open`, `onOpenChange`. With the focus in `children`, Shift+F10 or the ContextMenu key opens it under what has the focus, at its start, turned above it where the window ends, its first row that can be chosen lit; not in a field, which keeps the browser's menu of edits, nor while a word is composed (`useContextMenuParts`). It answers only what happens in `children` on the page: a right click, a long press or its keys in a popup opened from within (a row's own Menu) are that popup's. Choosing a row or Escape closes it, and the focus goes back to what had it, or to the next control where its row has gone; a press outside only closes it. It is a shortcut, never the only way to an action: every action in it is also on a control in view, typically a Menu behind a "more" IconButton on the row or the card, or on the page it opens, which the app lays out and the menu does not add | | | | | `cromma`: the Menu's card under the pointer, or 4px under what has the focus. `laper`: the action menu's card, beside the pointer, or 2px under what has the focus. `laper2`: the Menu's card, its corner 2px right of the pointer and 4px under it, or 2px under what has the focus. `wren`: the Menu's card under the pointer, or 6px under what has the focus, with no motion |
| `ConfirmDialog` (`dialog.tsx`, `overlay.ts`) | Base UI's alert dialog as one set of props: `open`, `onOpenChange`, `onClosed`, `title`, `description`, `confirmLabel`, `onConfirm`, `variant` (`primary`, `danger`), `busy`. Cancel and the action are its only buttons, and Cancel has the focus as it opens; Escape answers it as Cancel unless it is busy, and a press outside never does, nor takes the focus from it | | | | |  |
| `ConfirmButton` (`confirm-button.ts`) | A danger Button that asks first: `label` (on the button and in the question), `confirmLabel`, `description`, `onConfirm`, and a Button's other props. It opens a danger ConfirmDialog, and only the dialog's action calls `onConfirm`, closing the dialog as it does. Disabled or loading, it opens nothing | | | | |  |
| `useToast` (`toast.tsx`) | Raises a toast in the style's stack, which its `UiProvider` holds: `title`, `description`, `tone` (`success`, `danger`, told at once as an alert). At most three show at once (`TOAST_LIMIT`), and each stays five seconds (`TOAST_MS`) | | | `toast()`, for where a hook cannot reach, and its `ToastMessage`, which take Laper's `info` and `warning` too | `toast()`, for where a hook cannot reach, and its `ToastMessage`, which take every `Tone` |  |
| `Avatar` (`avatar.ts`) | Someone, drawn from `name` beside where the name is written, hidden from assistive technology; the same name is always drawn the same, and `children` drawn in its place | `size` (`md`, `lg`) | `size` (`md`, `lg`, `xl`) | `size` (`sm`, `md`, `lg`) | | `cromma`: the name's first letter, on a tile in one of the chart's hues, picked by the name. `laper`, `laper2`: the name's first two letters, or its first character in Chinese, Japanese and Korean. `wren`: a pixel pattern seeded by the name |
| `Checkbox`, `CheckboxGroup` (`checkbox.ts`) | Base UI's checkbox: `checked`, `defaultChecked`, `onCheckedChange`, `indeterminate`, `disabled`, a form's `name`; its `children` are its label, and a press on them ticks it. The group holds the `value` of each box ticked, and a `parent` box ticks them all. In a frame of rows (a row of a card, a table's cell: Frames) a box with its words is the plain mark before them | | | | | `laper`: a box with its words is an option card, the mark at its end, glowing once ticked, but in a frame of rows (D112) |
| `RadioGroup`, `Radio` (`radio.ts`) | Base UI's radio group: `value`, `defaultValue`, `onValueChange`, `disabled`, a form's `name`; a radio's `children` are its label. In a frame of rows (a row of a card, a table's cell: Frames) a radio with its words is the plain mark before them | | | | | `laper`: a radio with its words is an option card, the mark at its end, glowing once chosen, but in a frame of rows (D112) |
| `Tabs`, `TabsList`, `Tab`, `TabLink`, `TabsPanel` (`tabs.tsx`) | Base UI's tabs, composed: `value`, `defaultValue`, `onValueChange`; a tab's `value` and `disabled`; a tab that is an `<a>`, or the router's link through `render`; a panel's `keepMounted`. Where the tabs do not fit, their row scrolls sideways, fading at an end with more past it; no tab is wider than the row's own box (its content box: as wide as it shows, less its padding), its name cut there and shown whole on demand, so a row whose tabs fit cuts nothing. The chosen tab is brought into view by scrolling the row alone, and the one the keyboard reaches by scrolling the row and the page to it (`useScrollingRow` in `scrolling-row.ts`): in the row, the least that brings it whole clear of the fades where it fits between them, else to the row's middle, so the fades fall on its own insets first, and at an end of the range on one side or neither. While the keyboard is on a tab, the row does not fade, so the ring is whole. A Page's sub-pages do the same | | | | |  |
| `Table`, `TableRow`, `TableHead`, `TableCell`, `TableSkeleton` (`table.ts`) | The page's own table, composed: `head`, the rows as `children`, `empty`, `foot`, a name; a column's `numeric` on its head and cells; its `secondary` on them, for one the rows can be read without, never the first nor one a cell spans with others: a table with no room for all its columns at the widths given leaves it out, so it scrolls only where it has none for the rest either, and the last column shown ends where the table's last does; and its `sort` and `onSort` on its head (`aria-sort`, its name a button asking for the next order); the skeleton's `rows`, of which it holds at most `SKELETON_ROWS` (10). It shows every row it is given: a long list is paged by its owner, through `foot` (`usePagedRows`, in `pagination.ts`, holds the page). A column's `width` on its head (a length or a percentage, `ColumnWidth`) lays the table out by its columns: they keep the widths given whatever a page or an order holds, those given none share the rest at eight characters at least (twelve where nothing can hover), or at the `least` its head says for what its cells hold (a length, `ColumnLength`: a rank before a name), and below the sum of all that the table scrolls sideways. A table that pages or sorts gives its other columns their widths and leaves its name's to fill; a short one given none is laid out from what it holds, each column keeping the same least width, or all it holds where that is less, so a field in a cell has that much; where it stands flush at the foot of a frame of rows (a Section's card), its last row takes the frame's bottom corners; over a `foot`, and where a frame pads it or none holds it, the row is square; flush at the frame's head, what draws a ring in its top corners takes those. The skeleton's rows share the columns. A cell's text stays on one line, its words cut where they run past the column and shown whole on demand (`Truncate`); a row shows its cells' cut words, as a link may stretch over it. A table wider than its frame scrolls sideways inside it, reached by the keyboard while it does, and a row ringed there is ringed across the part in view, over the frame's shade. Its rows are a frame of rows (Frames): what a cell holds draws no frame of its own | | | | | `cromma`: a small chevron, in the ink while the rows are sorted by its column. `laper`: stacked chevrons, the order in the brand; another page of rows leaves it as tall as it was. `laper2`: an arrow in the brand while the rows are sorted by its column. `wren`: an arrow in a small square, filled while sorted |
| `Pagination` (`pagination.ts`) | The way between a list's pages: `page`, `onPageChange`, `total`, `pageSize`, and the choice of a size, of `pageSizes` (default 10, 25, 50, 100), where `onPageSizeChange` is given. A callback restricted to custom sizes requires their list. The rows in view out of how many are shown and said politely as the page changes; the steps are a landmark. On a single page there is nothing to step: the steps are not shown, only the count. A `page` past the last is drawn as the last (`pagesOf`). `usePagedRows` holds the page of a list all in hand by the row that leads it, so a page size changed keeps that row in view; the same list grown or shrunk keeps its page, the last there is once rows are taken from it, and another list (its `key`: a search, a filter, an order) opens on its first | | | | | `cromma`: steps a page at a time, the page in view named between the two. `laper`, `laper2`: steps to the first and last page, and a page's number typed. `wren`: the pages around the one in view |
| `PaginationLinks` (`pagination-links.tsx`) | Pagination's steps as links, each page's way given by `href(page)` or drawn as the router's link by `render(page)`. A step with nowhere to go has `aria-disabled` and no `href`; on a single page only the count is shown. A `page` past the last is drawn as the last | | | | | As Pagination |
| `Toolbar`, `ToolbarButton` (`toolbar.ts`) | Base UI's toolbar, a few controls floating over what they act on: its `aria-label`; a button's `label`, its name and its tooltip, its `icon`, and its `keys`, as a Tooltip's | | | | `ToolbarSeparator` | `wren`: its buttons share one tooltip, which glides between them |
| `TextLink` (`text-link.ts`) | A link in running text: an `<a>`, or the router's link through `render` | | | | |  |
| `Separator` (`separator.ts`) | Base UI's separator, `horizontal` or `vertical`, read with its orientation; `dashed`. Given `children`, the words are read and the lines either side only drawn | | `align` (`start`, `end`) for the words | `align` (`start`, `end`) for the words | | `cromma`: no room of its own, an upright line as tall as its row. `laper`: 16px either side, an upright line as tall as its row. `laper2`, `wren`: no room of its own, an upright line 1em tall |
| `Swatch`, `ColorPicker` (`color.ts`) | A colour's mark, drawn only and never read, in a `size` (`sm`, `md`); and the choice of one colour of a few, Base UI's radio group named by `aria-label`, the arrow keys moving the choice, one always chosen | | `shade` on Swatch, whose `color` defaults to the data green | `shade` on Swatch, whose `color` defaults to the chart's first colour | | `cromma`: the colours in a row that wraps, a ring round the chosen. `laper`, `laper2`: the colours in a honeycomb lens opened from a button. `wren`: the colours in a row at once, a ring round the chosen |
| `Statistic`, `StatisticGrid` (`statistic.tsx`) | A figure a reader comes for: its `label`, its `value` written as it is read (`null` while it loads: its place held, unread, by a placeholder a figure's line tall and six of the figure's characters wide, never wider than its column; its label kept; its change and hint unseen and unread, holding their room), `unit`, `change` in a `changeTone` (`neutral`, `success`, `danger`), `hint`, and `size` (`md` in a row, `lg` leading a page). A new figure is said at once. Figures side by side stand in a StatisticGrid, a list of them (`aria-label`), on columns all as wide, `repeat(auto-fit, minmax(min(<least>, 100%), 1fr))`, as many to a line as fit: a figure arriving, or changing to more digits or fewer, moves none beside it | | `from`, what the figure rolls up from; `align` (`start`, `end`), where it stands in its column while the grid's figures share one line | `from`, what the figure rolls up from; `align` (`start`, `end`), where it stands in its column while the grid's figures share one line | | `cromma`: the name over the figure; a grid's columns at least 160px, each a tile 8px from the next, or ruled apart inside a frame. `laper`: the figure first, its characters flipping as it changes; a grid's columns at least 188px, 24px apart, four across Laper's Writing stats dialog. `laper2`: the figure over its name, or its name over a leading figure (`size="lg"`); a grid one plaque split by hairlines, its columns at least 188px. `wren`: the name over the figure in a row; a leading figure over its name, the change beside the name; a grid's columns at least 180px, 12px apart |
| `Legend`, `LegendItem` (`legend.ts`) | A chart's series as a list (`aria-label`, `orientation`): each entry's `color` (drawn only), `label`, `value` and `detail`. Given `onPressedChange`, an entry is Base UI's toggle that picks its series out (`pressed`) | | | | | `cromma`: while one entry is pressed, the others are faded. `laper`: rows of Laper's chart readout, while one entry is pressed the others faded. `laper2`: Laper's tiles, a dot and a name over a figure, while one entry is pressed the others faded. `wren`: while one entry is pressed, the others are pushed back |
| `Readout` (`readout.ts`) | A drawing's figures at a point: `open`, `anchor`, `title`, `rows` (`id`, `label`, `color`, `value`, `dimmed`) in the order given, and their `total` (`Labels.total`). `usePointerReadout` reads the pointer and a finger alike in every style | | | | | `cromma`: over the point, or under its mark where there is no room, on a menu's surface, moving at once and fading as it goes. `laper`: over the mark on a spring, fading as it goes. `laper2`: a card centred over the point, moving on Laper's spring. `wren`: at the drawing's top, beside the point, moving at once |
| `Tone` (`tone.ts`) | How something stands, in the words every component that shows a state takes: `neutral`, `info`, `success`, `warning`, `danger`, listed as `TONES` | | | | |  |
| `Tag` (`tag.ts`) | A short word beside a name: `children`, `tone`, `icon` | | | | `size`, `variant` (`filled`, `outlined`) |  |
| `Status` (`status.ts`) | A mark in a `tone`'s colour with the words that say the state, or alone and named by `aria-label`, which it also shows under the pointer | | | | |  |
| `Alert` (`alert.ts`) | A notice of a lasting state, in the page: `tone`, `title`, `description`, the way forward as `children`, and `role` (`alert`, `status`) where it appears in answer to something. Inside a frame (Frames) it is a band, as wide as what holds it, its tint and mark kept and its edge let go: among a frame's rows it is one of them, running to the frame's sides, square but at the frame's corners, and ruled as they are; in padded content it keeps the padding, rounded `--box-radius` | | | | |  |
| `Empty` (`empty.ts`) | What stands where there is no content: `title`, `description`, `icon` (or the style's own picture in its place), the way forward as `children` | | | | `size` (`md`, `lg`) | `cromma`: the caller's icon, and none where none is given. `laper`: Laper's empty trays. `laper2`: Laper's own drawing, whatever icon it is given |
| `Meter` (`meter.ts`) | Base UI's meter, a measurement in a known range as a bar: `value`, `min`, `max`, `aria-label`, `size` (`sm`, `md`), `tone` (`success`, `warning`, `danger`), in which it is drawn only when given one. `usageTone` is the tone of a meter of what is used against a limit, for its caller to give it | | `MeterSkeleton` | `MeterSkeleton` | |  |
| `Progress` (`progress.ts`) | Base UI's progress, how far a task has got as a bar: `value`, `min`, `max`, `aria-label`, `size` (`sm`, `md`) | | | | |  |
| `Spinner` (`spinner.tsx`) | Work of no known length under way: `size` (`sm`, `md`, `lg`); given an `aria-label` it is said as a progress bar with no end | | A `size` in pixels | | |  |
| `ScrollArea` (`scroll-area.ts`) | Base UI's scroll area, scrolling down or across inside the page, reached by the keyboard while there is more: `children`, `orientation` (an `Orientation`, `placement.ts`), `fade` (down's: across, where it cannot know where its content's words fall, a shade always falls at a side with more past it, deepening as it is scrolled from that side, the focus brought into view clear of it), `className` for its size, and `scrollRestoration`, which gives the area a name of its own (`useScrollName`), so an app's router that keeps the place of what scrolls opens it at its start on each page | | | | |  |
| `Sheet`, `SheetBody`, `SheetFooter` (`sheet.ts`, `overlay.ts`) | Base UI's drawer as a side panel: a panel from the side of the screen over the page, holding a detail or a short task, a dialog to a screen reader. `open`, `onOpenChange`, `onClosed`, `title`, `description`, `side` (`right`, `left`), `busy`, `disablePointerDismissal`. Escape, its close button, a press outside and a swipe towards its edge close it, unless it is busy; a press outside does not under `disablePointerDismissal`, and leaves the focus where it was. The body is reached by the keyboard, with its ring, while it scrolls | | | | |  |
| `Drawer`, `DrawerBody`, `DrawerFooter` (`drawer.ts`, `overlay.ts`) | Base UI's drawer as a bottom panel, for a phone first: a panel risen from the bottom edge of the screen over the page, holding a detail or a short task, a dialog to a screen reader. `open`, `onOpenChange`, `onClosed`, `title`, `description`, `busy`, `disablePointerDismissal`. It is as tall as what it holds, up to a height that leaves the top of the screen in view. Escape, its close button, a press outside and a swipe down close it, unless it is busy; a press outside does not under `disablePointerDismissal`, and leaves the focus where it was. The body is reached by the keyboard, with its ring, while it scrolls, and a swipe down in it scrolls it to its top before it moves the drawer | | | | |  |
| `NumberField` (`number-field.ts`) | Base UI's number field, a number or nothing: `value`, `onValueChange`, `onValueCommitted`, `min`, `max`, `step` (and `smallStep`, `largeStep`), `format`, `locale`, and what a form makes of it (`name`, `required`, `disabled`, `readOnly`): what of Base UI's a caller decides. Unless `format` says otherwise it is written as `Intl.NumberFormat` writes it in the page's language (1234 as 1,234) | | A `unit` set in the field | A `unit` set in the field | `size` |  |
| `DatePicker` (`date-picker.tsx`, `calendar.ts`) | One day, written `YYYY-MM-DD`: `value`, `defaultValue`, `onValueChange`, `min`, `max`, `disabled`, `clearable`, `placeholder`, a form's `name`, `aria-label`. Its button is a combobox, a Field's control; it opens a month's grid in a Popover, every month in six weeks so the grid keeps its height from month to month, where the arrows move a day or a week, Page Up and Page Down a month (with Shift a year), Home and End to the week's ends, and Today chooses today; a press on a day of a month either side chooses it where it stands. The month's and the days' names, and the week's first day, come from `Labels` (`locale`, `weekdays`, `weekStart`) | | | | Steps by a year (`Labels.previousYear`, `nextYear`) | `cromma`: small round days, Today at the foot, the day written as the language writes it. `laper`, `laper2`: Laper's calendar, Today and Clear in its foot, the day in figures as the language writes them. `wren`: round days, Today in the middle of the foot, a clear disc over the icon, the day shown `YYYY-MM-DD` |
| `Textarea` (`textarea.ts`) | Text of several lines, in a `Field` as an `Input` is: `value`, `onValueChange`, `rows`; given `rows`, it is drawn that many lines tall | | | | `autoSize`, growing with what is typed |  |
| `PasswordInput` (`password-input.ts`) | An `Input` for a password, with a toggle that shows what was typed while it is on (said to be pressed), disabled with the field however it is disabled (its own `disabled`, a disabled `Field`); a press on it leaves the focus in the input | | | `size` | `size`, `prefix` |  |
| `Combobox` (`combobox.tsx`) | Base UI's combobox with its input in the popup: one option chosen from a list its owner searches, each with a `detail` where it has one (a line under it). A trigger showing the choice (or `placeholder`) opens a popup headed by the search, the focus in it, the chosen option lit as it opens (the first where none is), and the first found as one types, for Enter; Escape closes it, the focus back on the trigger. A letter typed on the shut trigger moves the choice to the option it begins. `options`, `value` (the option), `onValueChange`, `onTermChange` (each key typed, and `''` as the search empties), `searching` (the list `aria-busy` meanwhile), `empty`, `clearable` (a button by the trigger; Backspace or Delete on it), `placeholder`, `searchPlaceholder`, `disabled`, `name` | | `variant` (`field`, `pill`), `loading`; `TreeSelect` | `variant` (`field`, `pill`), `loading`; `TreeSelect` | |  |
| `Autocomplete` (`autocomplete.tsx`) | Base UI's autocomplete: a text field whose value is the text, with suggestions under it, opened as one types, by a press on the field or the down arrow, and shut while it would show nothing. It opens with the first suggestion lit, which Enter or a press fills in; Escape closes it with the text as it was, and with the list shut Enter keeps the typed text and Escape empties it, as Base UI's does, leaving a popup round it open for the next Escape, but for an Escape that ends a composition, which is the input method's. The list opens only while the field has the focus: suggestions that come once it is left open nothing. An option's `icon` and `detail` (a line under it), and the list's `heading`. `options`, `value`, `onValueChange`, `searching` (the list `aria-busy` meanwhile), `empty`, `placeholder`, `disabled`, `name` | | | | `suffix` |  |
| `SearchInput` (`search.ts`) | A page's search of what it lists: a searchbox named by `aria-label`, its text held by its caller (`value`, `onValueChange`), `placeholder`, and `searching` while the list follows what was typed. Once something is typed, Escape empties it, and so does a button for a pointer (`Labels.clear`), no stop for Tab, a press on which leaves the focus in the field; while it searches, a style may show that in the button's place, and Escape empties it all the same. Given no width, it is as wide as its place, and keeps its width as what stands at its end comes and goes. In a dialog or a popover that Escape is the field's, and the next one closes it. A word composed through an input method reaches the caller once it is committed | | | | `onSearch`, on Enter; `keys` that bring the focus to it from anywhere |  |
| `CommandPalette` (`command.tsx`) | A search over the whole app in a dialog, on Base UI's Dialog and an always-open Autocomplete: `aria-label`, `open`, `onOpenChange`, `onClosed`, `term`, `onTermChange`, the results in `groups` (each a `label` and results with `key`, `title`, `description`, `icon`, and an `href` or the router's link as `render`), `searching`, which makes the list of results `aria-busy`, `placeholder`, `hint`, `empty`. It hangs in the Dialog's viewport from near the top of the window, so the field stays where it is as the results grow and shrink under it, and the results scroll under a name of their own, as a Page's content does. A result is a link it opens; Mod+Enter opens it in a new tab, but not while a word is composed. `useCommandShortcut` opens it on Mod+K pressed anywhere on the page, as a page's shortcut (`useShortcut`), so not over a modal; the same keys close it as Escape does, and held down, they act once | | | | | `cromma`: the dialog's card hung an eighth of the window down, what was found in groups under their names. `laper`: Laper's docs palette, its top where it stands centred at its tallest, each result led by its group, the keys and what they do named in its foot. `laper2`: Laper's palette hung from the top of the window, what was found in groups under their names, what can be found and the keys that open and close it named in its foot. `wren`: a card 15% down the window, Esc named at the field's end |
| `CopyButton`, `CopyField` (`copy-button.ts`, `copy-field.ts`, `copy.ts`) | A value copied to the clipboard, by a small button or shown on its own with the way to copy it: `label`, `value`. A CopyField's `label` is not drawn: it names the control that copies, for a screen reader, and the toast. A toast says that it was copied, or that it could not be, and is what a screen reader hears. While the copy is fresh, for `COPIED_MS` from whichever copy the clipboard answered last, `copied` is true and the control carries `data-copied`; a style draws it where its look has a mark for it. A CopyField's value is read out with the control that copies it | | | | A CopyField's `prefix` (a command's `$`); a CopyButton's `glass`, as an IconButton's | `cromma`: the value on a pill key, the whole of it the button that copies. `laper`: the value cut short where it does not fit, a link's way to it in the secondary ink. `laper2`: a long value's lead cut and what follows its last `/` or `=` kept, the whole shown in a tooltip. `wren`: the value scrolled where it does not fit |
| `Skeleton` (`skeleton.ts`) | A placeholder sized by `className`, hidden from assistive technology; the region it fills says that it is loading | `shape` | `shape` | `shape`, `SkeletonText` | `SkeletonText`, `SkeletonAvatar`, `SkeletonButton` |  |
| `UiProvider` (`provider.tsx`) | `labels`, `explain`, and around the app the stack its toasts are shown in | | | | |  |
| `Labels`, `ENGLISH`, `CHINESE` (`labels.ts`, `labels-zh.ts`) | The words primitives say for themselves: every word any style says, in one dictionary, so an app sets its words once whatever style it installs. They are grouped by who says them: the contract or every style, `laper` and `laper2`, every style but `laper`, `cromma` and `wren`, `wren` alone | | | | |  |
| `Explain` (`explain.ts`) | How a failure is worded | | | | |  |

Everything else a style has is its own: a component enters the contract once every style draws
it.

## The styles

- **`laper`** copies Laper's logged-in app, 1:1, as it looked before its redesign of late 2026.
  `docs/laper.md` is its standard.
- **`laper2`** copies Laper's logged-in app, 1:1, as it has looked since that redesign.
  `docs/laper2.md` is its standard.
- **`wren`** is the quiet, neutral style that two of the apps Magpie serves each keep a copy
  of: a near-black brand, hue kept for status, system typefaces, springs under a press. Each of
  its components reconciles the two copies. `docs/wren.md` is its standard.
- **`cromma`** copies the desktop app CrommaCode, 1:1, as version 1.0.59 draws it.
  `docs/cromma.md` is its standard.

## Scope

Magpie holds what a different app could install and use as it is. Whatever says which app it
is in stays in that app.

| Magpie's | The app's |
|---|---|
| Role tokens: surfaces, text, the brand, status and chart colours, type, radii | Colours that stand for the app's own things: the value its skin gives the brand, the brands of what it lists, its series' colours beyond the chart roles |
| Base rules and component styles, each used by a primitive or a state any app's content can be in | Styles only one of its own components needs |
| Primitives: controls, overlays, the shell and the frames of a page, the marks figures are shown with | Components that know its data, and its pages, built from primitives |
| The glyphs the primitives draw themselves (a chevron, a cross, a tick), and the frame icons are drawn in | Its logo, and the icons of its pages and its actions, drawn in that frame |
| The few words a primitive says for itself (`Labels`) | Every word that names its own things, passed to the primitive by its caller |
| How a failure is shown | Why it failed, in its words (`explain`) |

A new entry passes three tests:

1. **It is named for what it is**, never for what one app uses it for: `Meter`, not a quota
   bar; `--color-data`, not an agent's colour.
2. **Everything it shows comes from its caller**: text, icons, colours of the caller's things,
   rows. It reads no app's modules, storage keys or routes, and names nothing of an app's in
   its code.
3. **Nothing in it waits for a use.** A token, a utility or a glyph is here because a primitive
   reads it, or because it is a state any app's content takes. What only one app's component
   needs arrives with that component, once it passes the first two tests.

A component that fails them is not turned away for good: its neutral part moves here (the frame,
the mark, the motion) and what names the app stays behind.

## Bringing a component into the contract

1. Read what each style's source does with it, and what the apps pass it. Settle one set of
   props by the conventions above; what not every style has stays the own of each that has it.
2. Write its type in `registry/ui/contract/`, saying what each prop means in words that hold
   for every style. What every style would build the same way on Base UI (how a prop reaches
   Base UI's parts, a behaviour no look changes) is written there too, as a helper each
   style's component is made of.
3. Write, beside it, the tests of what it promises, over `EACH_STYLE`.
4. In the component's contract module, augment `Contract` in `./components` with its name and
   props. A generic component also supplies its call signature in `GenericComponents`.
   Implement it in each style and export it from `styles/<style>.ts`.
5. Use it in the fixture's page, so every style is installed and built with it.
6. Give it a page in the workbench, a file in `workbench/src/demos/` written against the
   contract alone, drawn by every style.
