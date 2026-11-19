import { Autocomplete } from '@base-ui/react/autocomplete'
import { useEffect, useEffectEvent } from 'react'

import { pressedKeys, useAppleKeyboard } from './kbd'
import { SEARCH_KEYS } from './shell'

// The command palette, in every style: what is found by its name from anywhere in an app, each
// result opening its page. Every style draws it on Base UI's command palette, a Dialog holding
// an Autocomplete whose list is inline and always open (Base UI's docs: Autocomplete, Command
// palette): the field typed into at its head, what was found under it in groups. To a keyboard
// and a screen reader the field is a combobox named by `aria-label`, focused as it opens; the
// arrow keys move the highlight, which rests on the first result found; Enter opens the
// highlighted result; Escape closes it. Each result is a link, an `<a>` (`href`) or the router's
// link in its place (`render`), so a press with Cmd or Ctrl (or the middle button) opens it in a
// new tab as any link does, and Cmd or Ctrl with Enter does the same for the highlighted one,
// the palette left open. A result opened in place closes it.
//
// Its owner holds what is typed and answers it: nothing is filtered here. While the answer is
// on its way (`searching`) it says so; what was found last stays until it comes. Before
// anything is typed it says what can be found (`hint`), and where a search found nothing, that
// it did (`empty`), both read out. It opens and closes on the keys the sidebar's search names,
// Cmd+K or Ctrl+K (`SEARCH_KEYS`), wherever the focus is, through `useCommandShortcut`.

/** A result: what it is called, a line on it, what stands for it, and the page it opens. */
export type CommandItem = {
  /** Tells it from the others in its group. */
  key: string
  /** What it is called: shown, and its name to a screen reader. */
  title: string
  /** A line on it, shown beside the title. */
  description?: string | null | undefined
  /** What stands for it before its title (a page's, a kind's icon), which the style sizes; drawn only. */
  icon?: React.ReactNode | undefined
} & (
  | {
      /** The address of the page it opens. */
      href: string
      render?: undefined
    }
  | {
      href?: undefined
      /** The router's link to the page it opens, drawn in an `<a>`'s place (`<Link to="/reports/$id" params={…} />`). */
      render: React.ReactElement
    }
)

/** Results of one kind, under its name. */
export interface CommandGroup<Item extends CommandItem = CommandItem> {
  /** Tells it from the other groups. */
  key: string
  /** What its results are, shown over them. */
  label: string
  /** Its results, in the order they are shown. */
  items: Item[]
}

/**
 * The palette over the page, controlled, as every overlay is. Picking a result closes it;
 * `onClosed` follows once it has gone, where the owner empties what was typed for the next time.
 */
export interface CommandPaletteProps<Item extends CommandItem = CommandItem> {
  /** What it searches, the field's name to a screen reader ("Search"). */
  'aria-label': string
  open: boolean
  onOpenChange: (open: boolean) => void
  /** It has closed and gone from the screen. */
  onClosed?: (() => void) | undefined
  /** What is typed, held by the owner. */
  term: string
  /** Each change to what is typed, `''` as it is emptied. */
  onTermChange: (term: string) => void
  /** What was found for `term`, a group for each kind that found anything. */
  groups: ReadonlyArray<CommandGroup<Item>>
  /** The answer to what was typed is on its way. */
  searching: boolean
  /** What the field shows while it is empty: what can be typed. */
  placeholder: string
  /** What it says before anything is typed: what can be found. */
  hint: string
  /** What it says where a search found nothing. */
  empty: string
}

/**
 * Opens and closes the palette on the keys the sidebar's search names (`SEARCH_KEYS`: Cmd+K on
 * an Apple keyboard, Ctrl+K elsewhere), wherever the focus is: `toggle` is called on each, and
 * the browser's own use of the keys is held back.
 */
export function useCommandShortcut(toggle: () => void) {
  const onToggle = useEffectEvent(toggle)
  const apple = useAppleKeyboard()
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!pressedKeys(event, SEARCH_KEYS, apple)) return
      event.preventDefault()
      onToggle()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [apple])
}

/** How many results the groups hold, as the palette's status says. */
export const resultCount = (groups: ReadonlyArray<CommandGroup>) =>
  groups.reduce((sum, group) => sum + group.items.length, 0)

/**
 * Base UI's Autocomplete root as the palette has it, which a style draws the palette's field
 * and list inside: inline and always open, over the owner's groups as they come, nothing
 * filtered here, the first result highlighted and the highlight kept as the list changes. A
 * result opened is not what was searched for, so it leaves `term` as it was.
 */
export function CommandRoot(
  props: Pick<CommandPaletteProps, 'term' | 'onTermChange' | 'groups'> & { children: React.ReactNode },
) {
  const { term, onTermChange, groups, children } = props
  return (
    <Autocomplete.Root
      open
      inline
      items={groups}
      value={term}
      onValueChange={(value, details) => {
        if (details.reason !== 'item-press') onTermChange(value)
      }}
      filter={null}
      itemToStringValue={(item: CommandItem) => item.title}
      autoHighlight="always"
      keepHighlight
    >
      {children}
    </Autocomplete.Root>
  )
}

/**
 * What a style's field takes: Cmd or Ctrl with Enter opens the highlighted result in a new tab,
 * by the address its link carries, and leaves the palette open (Base UI leaves a key held with
 * a modifier alone). The highlighted result is the one the field names as its active one.
 */
export function openInTab(event: React.KeyboardEvent<HTMLInputElement>) {
  if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey)) return
  const active = event.currentTarget.getAttribute('aria-activedescendant')
  const link = active ? event.currentTarget.ownerDocument.getElementById(active)?.closest('a') : null
  if (link?.href) window.open(link.href, '_blank', 'noopener')
}

/**
 * What a style's Autocomplete.Item for a result takes: the result as its value, drawn as its
 * link (an `<a>` to its `href`, or the router's link), and closing the palette as it opens the
 * page in place; a press that opens a new tab leaves it open, as it leaves the page.
 */
export function resultProps(item: CommandItem, onOpenChange: (open: boolean) => void) {
  return {
    value: item,
    render: item.render ?? ((link: React.ComponentProps<'a'>) => <a {...link} href={item.href} />),
    onClick: (event: React.MouseEvent) => {
      if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey) onOpenChange(false)
    },
  }
}
