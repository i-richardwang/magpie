import type { Popover } from '@base-ui/react/popover'

/** The side of its trigger a popover opens on; it turns to the other where the window ends too soon. */
export type PopoverSide = 'top' | 'right' | 'bottom' | 'left'

/** Where along that side it lines up with its trigger: at the trigger's start, its middle, or its end. */
export type PopoverAlign = 'start' | 'center' | 'end'

/**
 * What a press opens beside its trigger, holding what a reader moves into and uses: a few
 * controls that take effect as they change, a longer explanation with a link. It is Base UI's
 * Popover, which a style dresses: to a screen reader the trigger is a button that says whether
 * it is open, and the popover a dialog named by `aria-label`. Opened, focus moves to the first
 * thing in it that takes focus; Escape, a press outside, or the trigger pressed again close it,
 * and focus returns to the trigger. The page behind stays usable while it is open. What only
 * labels something, and never holds a control, is a Tooltip.
 */
export interface PopoverProps extends Pick<Popover.Root.Props, 'open' | 'defaultOpen' | 'onOpenChange'> {
  /**
   * The one button that opens it, which keeps its own role and name and is marked while the
   * popover is open: a style's Button, or a `<button>`. A component given here passes on the
   * props and the ref it is handed to the `<button>` it draws.
   */
  trigger: React.ReactElement
  /** What it holds, which sets its own width. */
  children: React.ReactNode
  /** What it is, said by a screen reader as it opens: the dialog's name. */
  'aria-label': string
  /** `bottom` unless given. */
  side?: PopoverSide
  /** `center` unless given. */
  align?: PopoverAlign
}
