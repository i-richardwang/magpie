import { Accordion as BaseAccordion } from '@base-ui/react/accordion'
import { clsx } from 'clsx'
import { ChevronDown, ChevronRight, Play } from 'lucide-react'

// Sections one under another, each opened and closed by the heading that names it, drawn by
// styles/wren/components/accordion.css. A heading is a row whose words line up with the text
// around it, lit by a faint fill reaching 8px past them under the pointer, a grey mark beside
// them that turns as its section opens; the section folds open (fold.css), its content starting
// under the heading's words. On a fill, each heading stands on a faint tile; edged, the sections
// are rows of one rounded box, parted by a line. It is Base UI's Accordion: each heading is a
// stop for Tab, and says whether its section is open and which section it opens.

/** One section: its heading, and what it holds. */
export interface AccordionItem {
  /** Tells it apart from the others, and is what `value` holds while it is open. */
  value: string
  /** The words of its heading. */
  title: React.ReactNode
  /** What it holds while open. */
  children?: React.ReactNode | undefined
  /** Its heading cannot be pressed, and its words are greyed. */
  disabled?: boolean | undefined
  /** What stands at its heading's end, shown while the pointer or the keyboard's focus is on the heading: a button acting on the section. */
  action?: React.ReactNode | undefined
}

const VARIANTS = {
  borderless: 'wren-accordion-borderless',
  filled: 'wren-accordion-filled',
  outlined: 'wren-accordion-outlined',
}

/**
 * Where the mark that turns as a section opens stands, before the words, at the heading's end,
 * or a small triangle after the last of them: its glyph, and the list's class for its place,
 * which also says where a section's content starts.
 */
const INDICATORS = {
  start: { list: 'wren-accordion-mark-start', glyph: <ChevronRight /> },
  end: { list: 'wren-accordion-mark-end', glyph: <ChevronDown /> },
  inline: { list: 'wren-accordion-mark-inline', glyph: <Play fill="currentColor" strokeWidth={1} /> },
  none: null,
}

export interface AccordionProps
  extends Omit<BaseAccordion.Root.Props<string>, 'className' | 'style' | 'render' | 'children'> {
  items: readonly AccordionItem[]
  /** Its headings on the page (unless given), each on a faint tile, or the sections rows of one edged box. */
  variant?: keyof typeof VARIANTS | undefined
  /** Where each heading's mark stands: `start` unless given; `none` draws none. */
  indicator?: keyof typeof INDICATORS | undefined
  /** Whether more than one section may be open at once: true unless given. */
  multiple?: boolean | undefined
  /** Where it sits in a layout (a width, a margin), never how it looks. */
  className?: string | undefined
}

export function Accordion(props: AccordionProps) {
  const { items, variant = 'borderless', indicator = 'start', multiple = true, className, ...rest } = props
  const mark = INDICATORS[indicator]
  const glyph = mark && (
    <span aria-hidden="true" className="wren-accordion-indicator">
      {mark.glyph}
    </span>
  )
  return (
    <BaseAccordion.Root<string>
      {...rest}
      multiple={multiple}
      className={clsx('wren-accordion', VARIANTS[variant], mark?.list, className)}
    >
      {items.map((item) => (
        <BaseAccordion.Item
          key={item.value}
          value={item.value}
          disabled={item.disabled ?? false}
          className="wren-accordion-item"
        >
          <BaseAccordion.Header className="wren-accordion-header">
            <BaseAccordion.Trigger className="wren-accordion-trigger">
              {indicator === 'start' && glyph}
              <span className="wren-accordion-title">
                {item.title}
                {indicator === 'inline' && <span className="wren-accordion-tail">{glyph}</span>}
              </span>
              {indicator === 'end' && glyph}
            </BaseAccordion.Trigger>
            {item.action && <div className="wren-accordion-action">{item.action}</div>}
          </BaseAccordion.Header>
          <BaseAccordion.Panel className="wren-fold wren-accordion-panel">
            <div className="wren-fold-content wren-accordion-content">{item.children}</div>
          </BaseAccordion.Panel>
        </BaseAccordion.Item>
      ))}
    </BaseAccordion.Root>
  )
}
