import { PILL_BUTTON } from './button'
import { ChevronDownIcon } from './icons'
import { TURNING } from './popup'
import { Truncate } from './truncate'

// The pill in a page's header that opens a card and names the choice made in it: what a
// search-select, a tree-select and a popover open from.

/**
 * The trigger, as wide as its label up to 240px: a header pill (Laper's credits and Desktop
 * pills), held darker while open. It shows a PillFace.
 */
export const PILL_TRIGGER = `group flex max-w-60 cursor-default items-center select-none ${PILL_BUTTON}`

/**
 * What a pill trigger shows: its label, cut short where it runs out of room and shown whole in
 * the trigger's tooltip (a TruncateTrigger's), and a chevron turning over as it opens.
 */
export function PillFace({ label }: { label: string }) {
  return (
    <>
      <Truncate>{label}</Truncate>
      <span className={`flex shrink-0 text-ink-3 ${TURNING}`}>
        <ChevronDownIcon className="size-3.5" />
      </span>
    </>
  )
}
