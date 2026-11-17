# The wren style

`wren` is the quiet, neutral style that two of the apps Magpie serves each keep a copy of: a
near-black brand, hue kept for status, the
system's typefaces, springs under a press. This document is the standard every change to it
follows. What it shares with every other style is in `docs/contract.md`, which comes first:
a component the contract names is drawn here, not designed here.

## Principles

1. **Draw what the source draws.** A component's look, geometry and motion are the source's,
   read from both copies. Where the copies differ, take the one that is more complete or more
   correct, and say which in the component's comment only if a reader would otherwise wonder.
2. **The contract decides what it takes.** Names, props and behaviour are the contract's and
   Base UI's, not the source's: `variant` not `type`, `sm` not `small`, `onValueChange` not
   `onChange`. What only wren has is added beside the contract's props.
3. **Built on Base UI.** Where Base UI has the part, the component dresses it, as Base UI's
   documentation asks; where it has none, it is built with `useRender` and `mergeProps`.
4. **Nothing waits for a use.** A token, a class or a helper arrives with the component that
   reads it.
5. **What is read holds 4.5:1**, in both schemes. Where the source falls short, the value is
   deepened here, and the token's comment says so.
6. **It names nothing of its sources.** Its files land in apps, so they say what a thing is,
   never where it came from.

## Stylesheets

```
registry/styles/wren/index.css          the one sheet an app imports: the sheets below, in this order
registry/styles/wren/tokens.css         role tokens (@theme): the contract's, then wren's own
registry/styles/wren/base.css           the page components are drawn against, the focus ring, reduced motion
registry/styles/wren/components/*.css   a sheet to each component, imported in Tailwind's components layer
```

- **A component's look is its sheet's**, in plain CSS under classes of its own. Its `.tsx`
  names those classes and carries no utilities, so nothing has to be merged: a utility an app
  passes overrides the sheet because utilities come after the components layer.
- **Classes** are `wren-<component>`, then `wren-<component>-<part or modifier>`: `wren-button`,
  `wren-button-sm`, `wren-button-icon`. Blocks stand in the order they apply: the box, its
  sizes, its looks, what a prop adds, its parts.
- **State is read from what Base UI writes**: `[data-disabled]`, `[data-checked]`,
  `[data-invalid]`, `[data-pressed]`, `[data-open]`, `[data-starting-style]`. Not from
  `:disabled` or an ARIA attribute.
- **Colours are role tokens.** One that changes with the scheme and is not a token is one
  `light-dark()` of its two values; there is no `.dark` selector.
- **A token one component needs lives in its sheet**, on the component's class, named
  `--wren-<component>-<what>`. It moves to `tokens.css` when a second component reads it. A
  role every style has is named as the contract names it (`ink`, `line`, `page`).
- **A drawing more than one component wears has a home of its own**, named for what it is and
  not for any one of them: `listbox.css` (`wren-listbox-*`) is the list of options a Select, a
  Combobox and an Autocomplete open, and the input's shell (`inputShell` in
  `ui/wren/input.tsx`) is the field every component that is typed into is drawn in.
- **Focus** is `@apply focus-ring` on what takes it. A component that draws its ring on
  another element reads the `--focus-ring-*` variables.
- **Motion** in a sheet uses the duration and curve tokens. What moves on a spring gets its
  transition from `ui/wren/transitions.ts`, which ends it at once for a reader who prefers
  less motion, as `base.css` does for the sheets.

## What floats

A tooltip, a menu, a select's list, a popover, a dialog: each is Base UI's part, and they
share one footing (`styles/wren/components/tooltip.css` is the smallest whole example).

- **It portals as Base UI portals it**, with no container given: to the end of `<body>`, or
  into the popup it was opened from, so it comes after that one and goes with it. The app
  keeps its own layers inside its root (`isolation: isolate`, `docs/contract.md`).
- **One step stacks them all**, `--z-index-popup`, set on the positioner: a later popup covers
  an earlier one by coming after it in the document.
- **Its surface** is `raised`, edged by a hairline drawn with its shadow:
  `box-shadow: var(--shadow-sm), 0 0 0 1px var(--color-raised-line)`. A shadow is a step of
  `--shadow-*` by how large the thing is, `sm` for a tooltip; a larger step arrives with the
  first component that casts it.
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
