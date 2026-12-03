import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip'
import { useRender } from '@base-ui/react/use-render'
import { createContext, use, useState } from 'react'

import { useTooltipParts } from './tooltip'

// Words given a line, or a few, and cut short where they run past them, in every style: a place
// in the sidebar, a choice shown in its trigger, a cell of a table laid out by its columns'
// widths, a card's title. What is cut is not lost. While the words are cut, the style's tooltip
// shows them whole, as the pointer rests on them, or on the control, the card or the row they
// are in, and as a control there takes the keyboard's focus. Whether they are cut is measured
// only then (the words run past their box, across or down), so words that fit show no tooltip,
// and nothing watches their size meanwhile. The words are in the page whole, so a screen reader
// reads them once: the tooltip is not given as their description, and nothing takes the focus
// for it that would not take it otherwise. A screen that cannot hover has no tooltip, so there
// words wrap whole instead, but for words in a control that leads somewhere or opens something,
// which keep its line: where it leads, or what it opens, shows them whole.
//
// A style draws its Truncate on TruncateRoot round the element holding the words. A control
// holding a Truncate among other things (an icon, a chevron) has TruncateRoot round it, as has
// what holds several Truncates, any of which a link stretched over it would cover (a card, a
// side panel's entry, a table's row): the tooltip opens from the whole of it, a line to each
// Truncate cut, and the words drawn in it are only drawn.

export interface TruncateProps {
  /** The words: text, or the inline elements it is made of, such as a link. */
  children: React.ReactNode
  /** How many lines they take before they are cut: one unless given. */
  lines?: number | undefined
}

/** The mark on what holds a Truncate's words, which a style's sheet draws them by: how many lines they take. */
const TRUNCATE = 'data-truncate'

/**
 * What a style's Truncate puts on the element holding its words: how many lines they take, and
 * whether they wrap whole where nothing can hover (TruncateRoot's `wraps`).
 */
export const truncateProps = (lines: number, wraps: boolean) => ({
  [TRUNCATE]: lines,
  'data-truncate-wraps': wraps ? '' : undefined,
})

/** Whether words held by `element` (a Truncate's) run past their box, across or down. */
const isCut = (element: Element) =>
  element.scrollWidth > element.clientWidth || element.scrollHeight > element.clientHeight

/** The words of each Truncate in `element`, itself included, that are cut short as it is now. */
function cutWords(element: Element): string[] {
  const holders = [...(element.matches(`[${TRUNCATE}]`) ? [element] : []), ...element.querySelectorAll(`[${TRUNCATE}]`)]
  return holders.filter(isCut).map((holder) => holder.textContent ?? '')
}

/** Whether the words of a Truncate drawn here wrap whole where nothing can hover, as the TruncateRoot round it says. */
const WRAPS = createContext<boolean | null>(null)

/**
 * Whether the words of a Truncate drawn here wrap whole where nothing can hover (TruncateRoot's
 * `wraps`); `null` where no TruncateRoot is round it, so the Truncate is its own.
 */
export const useWraps = () => use(WRAPS)

type TruncateRootProps = Omit<BaseTooltip.Trigger.Props, 'render' | 'children' | 'handle' | 'payload'> & {
  /**
   * The element the tooltip opens from, which keeps its own role, name and behaviour: a control
   * a Truncate is in, or what holds Truncates. Given as a component, it passes on the props and
   * the ref it is handed to the element it draws.
   */
  children: React.ReactElement
  /**
   * Where nothing can hover, the words in `children` wrap whole, as nothing there shows them: it
   * is no control (a Truncate's own, a card, a row), or a control that leads nowhere and opens
   * nothing (a column's sort, a legend's toggle, a copy). Otherwise they keep the control's line,
   * shown whole where it leads or in what it opens (a place's page, a Select's list).
   */
  wraps?: boolean | undefined
  /** The style's tooltip round the cut words, whole: one line of the card to each Truncate cut. */
  card: (words: readonly string[]) => React.ReactNode
}

/**
 * Base UI's tooltip on `children`, opening (as the pointer rests on it, or on the keyboard's
 * focus) only while the words of a Truncate in it are cut, measured as it would open, and showing
 * those words whole in the style's `card`. A Truncate inside draws only its words. The rest of
 * the trigger's props (how long the pointer rests before it opens) are the style's, and what a
 * part rendering it hands it.
 */
export function TruncateRoot({ children, wraps = false, card, ...trigger }: TruncateRootProps) {
  const [words, setWords] = useState<readonly string[]>([])
  const { root } = useTooltipParts((open, details) => {
    if (!open) return
    const cut = details.trigger ? cutWords(details.trigger) : []
    if (cut.length === 0) details.cancel()
    else setWords(cut)
  })
  return (
    <WRAPS value={wraps}>
      <BaseTooltip.Root {...root}>
        <BaseTooltip.Trigger {...trigger} render={(props) => <Opener element={children} props={props} />} />
        {card(words)}
      </BaseTooltip.Root>
    </WRAPS>
  )
}

/**
 * `element` given the tooltip trigger's props, but for its mark that the tooltip is open: a
 * control may open a popup of its own (a Select's list, an account's menu), which is what that
 * mark on it says is open, and what its sheet draws it open by.
 */
function Opener({ element, props }: { element: React.ReactElement; props: React.HTMLAttributes<HTMLElement> }) {
  const { 'data-popup-open': _tooltipOpen, ...rest } = props as typeof props & { 'data-popup-open'?: string }
  return useRender({ render: element, props: rest })
}

declare module './components' {
  interface Contract {
    Truncate: TruncateProps
  }
}
