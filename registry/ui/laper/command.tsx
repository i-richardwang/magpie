import { Autocomplete } from '@base-ui/react/autocomplete'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import type { LinkOptions } from '@tanstack/react-router'
import { Link, useRouter } from '@tanstack/react-router'
import { useEffect, useEffectEvent, useId, useRef } from 'react'

import { useLabels } from '../contract/labels'
import { SearchStatus } from '../contract/search'
import { ArrowRightIcon, CloseIcon, SearchIcon } from './icons'
import { Kbd } from './indicator'
import { ScrollArea } from './scroll-area'
import { Highlight, SearchField, SearchSkeleton } from './search'

// The command palette: what is found by a name from anywhere, each opening its page. It is
// Laper's (EP, opened by its Pne and Nne) on Base UI's command palette, a Dialog holding an
// Autocomplete whose list is inline and always open (docs: Autocomplete → Command palette):
// the search's row at the head, what it found under it in groups, and a foot naming the keys.
// Each result is a link, so a press with Cmd or Ctrl (or the middle button) opens it in a new
// tab as any link does, and Cmd or Ctrl with Enter does the same for the highlighted one.

/** A result: what it is called, a line on it, and the page it opens. */
export interface CommandItem {
  key: string
  title: string
  description?: string | null | undefined
  link: LinkOptions
}

/** Results of one kind, under its name; Base UI reads a group's results from its `items`. */
export interface CommandGroup {
  key: string
  label: string
  items: CommandItem[]
}

/**
 * The palette over the page. Its owner holds the term typed and answers it with `groups`,
 * `searching` while they are on their way; what was found last stays, faded, until they come
 * (D33). `hint` says what can be searched for before anything is typed, `empty` what a search
 * that found nothing says. Picking a result closes it; onClosed follows once it has gone.
 *
 * Laper's sits in the middle of the window; this one hangs from near the top, so the field
 * typed into stays put as the list under it grows and shrinks (D32). On a phone it takes the
 * whole screen, and the foot, naming keys a phone has none of, is left out.
 */
export function CommandPalette(props: {
  'aria-label': string
  open: boolean
  onOpenChange: (open: boolean) => void
  onClosed?: (() => void) | undefined
  term: string
  onTermChange: (term: string) => void
  groups: CommandGroup[]
  searching: boolean
  placeholder: string
  hint: string
  empty: string
}) {
  const labels = useLabels()
  const { open, onOpenChange, term, groups, searching } = props
  const router = useRouter()
  const keysNote = useId()
  const input = useRef<HTMLInputElement>(null)
  const highlighted = useRef<CommandItem | undefined>(undefined)
  const typed = term.trim() !== ''
  // Nothing found is said by the list's Empty, which is announced too.
  const count = groups.reduce((sum, group) => sum + group.items.length, 0)

  /** Cmd or Ctrl with Enter: the highlighted result in a new tab, the palette left open. Base UI leaves a key held with a modifier alone. */
  const openInTab = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey) || !highlighted.current) return
    window.open(router.buildLocation(highlighted.current.link).href, '_blank', 'noopener')
  }

  return (
    <BaseDialog.Root
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={(next) => {
        if (!next) props.onClosed?.()
      }}
    >
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="fixed inset-0 z-(--layer-modal) bg-command-scrim transition-opacity duration-(--duration-fast) ease-standard starting:opacity-0 data-ending-style:opacity-0" />
        <BaseDialog.Popup
          aria-label={props['aria-label']}
          // The field, however it opened: opened by a touch, Base UI would focus the card and leave the keyboard down.
          initialFocus={input}
          className="fixed top-[12dvh] left-1/2 z-(--layer-modal) flex max-h-[min(36rem,76dvh)] w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 flex-col overflow-hidden rounded-2xl border border-line bg-page text-ink shadow-xl outline-none transition-[opacity,scale] duration-(--duration-fast) ease-standard starting:scale-90 starting:opacity-0 data-ending-style:scale-90 data-ending-style:opacity-0 max-md:inset-0 max-md:max-h-none max-md:w-full max-md:max-w-none max-md:translate-x-0 max-md:rounded-none max-md:border-0"
        >
          <Autocomplete.Root
            open
            inline
            items={groups}
            value={term}
            onValueChange={(value, details) => {
              // A result pressed opens its page; it is not what was searched for.
              if (details.reason !== 'item-press') props.onTermChange(value)
            }}
            filter={null}
            itemToStringValue={(item: CommandItem) => item.title}
            onItemHighlighted={(item: CommandItem | undefined) => {
              highlighted.current = item
            }}
            autoHighlight="always"
            keepHighlight
          >
            <SearchField
              look="palette"
              input={<Autocomplete.Input ref={input} />}
              inputProps={{
                'aria-label': props['aria-label'],
                'aria-describedby': keysNote,
                placeholder: props.placeholder,
                enterKeyHint: 'go',
                onKeyDown: openInTab,
              }}
              end={
                <BaseDialog.Close
                  aria-label={labels.close}
                  className="flex cursor-pointer rounded-md p-1 transition-colors duration-(--duration-fast) ease-standard hover:text-ink"
                >
                  <CloseIcon className="size-4" />
                </BaseDialog.Close>
              }
            />
            <ScrollArea
              scrollRestoration="own"
              className="max-h-[60vh] border-t border-line max-md:max-h-none max-md:flex-1"
            >
              <div className="p-2">
                <Autocomplete.Status className="sr-only">
                  <SearchStatus searching={searching} found={count} />
                </Autocomplete.Status>
                <Autocomplete.Empty>
                  {searching ? (
                    <SearchSkeleton />
                  ) : (
                    <p className="p-8 text-center text-caption text-ink-2">{typed ? props.empty : props.hint}</p>
                  )}
                </Autocomplete.Empty>
                <Autocomplete.List
                  aria-busy={searching}
                  className="transition-opacity duration-(--duration-fast) ease-standard empty:hidden aria-busy:opacity-60"
                >
                  {(group: CommandGroup) => (
                    <Autocomplete.Group key={group.key} items={group.items} className="mb-2 last:mb-0">
                      <Autocomplete.GroupLabel className="mb-1 px-2 pt-1 text-caption font-semibold text-ink-2">
                        {group.label}
                      </Autocomplete.GroupLabel>
                      <Autocomplete.Collection>
                        {(item: CommandItem) => (
                          <Autocomplete.Item
                            key={item.key}
                            value={item}
                            render={<Link {...item.link} />}
                            onClick={(event: React.MouseEvent) => {
                              // A press that opens a new tab leaves the palette open, as it leaves this page.
                              if (event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey)
                                onOpenChange(false)
                            }}
                            className="popup-item group/item flex w-full items-center gap-3 px-2 py-1.5 not-last:mb-0.5"
                          >
                            <span className="flex min-w-0 flex-1 items-center gap-2">
                              <span className="truncate text-body">
                                <Highlight text={item.title} term={term} />
                              </span>
                              {item.description && (
                                <>
                                  <span className="shrink-0 text-heading leading-6 text-ink-2">—</span>
                                  <span className="truncate text-caption text-ink-2">
                                    <Highlight text={item.description} term={term} />
                                  </span>
                                </>
                              )}
                            </span>
                            <ArrowRightIcon className="size-4 opacity-0 transition-opacity duration-(--duration-fast) ease-standard group-data-highlighted/item:opacity-100" />
                          </Autocomplete.Item>
                        )}
                      </Autocomplete.Collection>
                    </Autocomplete.Group>
                  )}
                </Autocomplete.List>
              </div>
            </ScrollArea>
            <div className="flex items-center justify-between border-t border-line bg-command-foot px-4 py-2 text-caption max-md:hidden">
              <span id={keysNote} className="sr-only">
                {labels.paletteKeys}
              </span>
              <span className="flex items-center gap-1.5">
                <Kbd keys={['↑']} />
                <Kbd keys={['↓']} />
              </span>
              <span className="flex items-center gap-3">
                <Kbd keys={['Enter']} />
                <Kbd keys={['Esc']} />
              </span>
            </div>
          </Autocomplete.Root>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  )
}

/** Cmd+K (Ctrl+K) anywhere opens the palette, and closes it again, as Laper's does (Nne). */
export function useCommandShortcut(toggle: () => void) {
  const onToggle = useEffectEvent(toggle)
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        onToggle()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])
}

/**
 * What opens the palette, drawn as the field it opens to, as Laper's search button: a rounded
 * well (py-2.5 round its keys, so 46px tall) with the magnifying glass, what it searches for
 * in grey, and its keys at the end, left out on a narrow screen. Folded into the sidebar's
 * 40px column, the glass alone.
 */
export function SearchButton(props: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={props.label}
      aria-keyshortcuts="Meta+K Control+K"
      onClick={props.onClick}
      className="flex w-full shrink-0 cursor-default items-center gap-3 rounded-xl border border-line bg-page px-4 py-2.5 text-left text-body text-ink-2 transition-colors duration-(--duration-fast) ease-standard hover:bg-hover collapsed:mx-auto collapsed:size-10 collapsed:justify-center collapsed:p-0"
    >
      <SearchIcon className="size-4" />
      <span className="min-w-0 flex-1 truncate collapsed:hidden">{props.label}</span>
      <span className="max-sm:hidden collapsed:hidden">
        <Kbd keys={['mod', 'K']} />
      </span>
    </button>
  )
}
