import { Field } from '@base-ui/react/field'
import { mergeProps } from '@base-ui/react/merge-props'
import { Popover } from '@base-ui/react/popover'
import { useEffect, useId, useRef, useState } from 'react'

import type { CalendarDate } from './calendar'
import {
  addDays,
  addMonths,
  clampDate,
  dateByKey,
  dateWords,
  isWithin,
  monthOf,
  startOfWeek,
  todayDate,
  weeksOf,
} from './calendar'
import { clearKeys } from './clearable'
import { useLabels } from './labels'
import { innermostEscape, useFinalFocus } from './overlay'

// One day of the calendar, chosen, in every style. The value is the day written YYYY-MM-DD
// (calendar.ts): a day, not a moment, so no time zone moves it between the viewer, the server
// and the form, and it is what a native date input gives and what a form sends, so an app's
// own date fields and this one hold the same thing.
//
// To a keyboard and a screen reader the trigger is a combobox that opens a dialog, named by
// the label of the field it is in or by `aria-label`, reading as the day chosen (or the
// placeholder). Pressed, it opens a Base UI Popover holding one month's calendar, the focus on
// the day chosen, or today where nothing is: a grid with one stop for Tab, in which the arrow
// keys move a day or a week, Page Up and Page Down a month (with Shift, a year), and Home and
// End to the week's first day and last; Enter or Space, or a press, chooses the day and closes
// it, the focus back on the trigger; Escape closes it with nothing changed. Today is marked,
// and said to be today. Days outside `min` and `max` are shown and cannot be chosen, nor
// reached by the keys. Under the calendar, Today chooses today, where it may be chosen. The
// month and the weekdays are written in the app's language (Labels.locale, Labels.weekdays),
// its week beginning where the language's does (Labels.weekStart). Inside a Base UI field it
// takes part in it: the trigger is the field's control, named by its label, described by its
// hint, marked as wrong once the field finds it so, and checked as it is left, not as the
// calendar takes the focus.

export interface DatePickerProps {
  /** The day chosen, held by the app; `null` while none is. */
  value?: CalendarDate | null | undefined
  /** The day chosen at first, where the picker holds its own; none unless given. */
  defaultValue?: CalendarDate | null | undefined
  /** A day was chosen, or the choice emptied (`null`). */
  onValueChange?: ((value: CalendarDate | null) => void) | undefined
  /** The first day that may be chosen. */
  min?: CalendarDate | undefined
  /** The last day that may be chosen. */
  max?: CalendarDate | undefined
  /** It cannot be opened, and is passed over by Tab. */
  disabled?: boolean | undefined
  /**
   * The choice may be emptied: by a control the style draws for a pointer while a day is
   * chosen (`Labels.clear`), and by Backspace or Delete on the trigger. Neither unless given.
   */
  clearable?: boolean | undefined
  /** What the trigger shows while no day is chosen: Labels.pickDate unless given. */
  placeholder?: string | undefined
  /** What the day is, for a picker with no field's label to name it. */
  'aria-label'?: string | undefined
  /** The name the day is sent under with a form, written YYYY-MM-DD (empty while none is chosen). */
  name?: string | undefined
  /** Where it sits in a layout (a width, a margin), never how it looks. */
  className?: string | undefined
}

/**
 * The day a picker holds and whether its calendar is open: the app's day where it holds one,
 * else its own, which a choice changes and reports. A choice closes the calendar; a disabled
 * picker opens nothing. `placeholder` is what the trigger shows while no day is chosen.
 */
export function useDatePicker(props: DatePickerProps) {
  const { value, defaultValue = null, onValueChange, disabled = false, clearable = false } = props
  const labels = useLabels()
  const [held, setHeld] = useState<CalendarDate | null>(defaultValue)
  const [open, setOpen] = useState(false)
  const chosen = value === undefined ? held : value
  const choose = (next: CalendarDate | null) => {
    setHeld(next)
    setOpen(false)
    if (next !== chosen) onValueChange?.(next)
  }
  return {
    chosen,
    choose,
    open,
    setOpen: (next: boolean) => setOpen(next && !disabled),
    canClear: clearable && chosen !== null && !disabled,
    placeholder: props.placeholder ?? labels.pickDate,
  }
}

/**
 * Base UI's Popover root as the contract has it, which a style draws its picker's parts inside:
 * open as the picker says, and asked to open or close through it, as a popup's root hears it
 * (`innermostEscape`). Given a `name`, the day is sent with a form from a hidden input after
 * the parts.
 */
export function DatePickerRoot(props: {
  picker: ReturnType<typeof useDatePicker>
  name?: string | undefined
  children: React.ReactNode
}) {
  const { picker, name, children } = props
  return (
    <>
      <Popover.Root open={picker.open} onOpenChange={innermostEscape(picker.setOpen)}>
        {children}
      </Popover.Root>
      {name !== undefined && <input type="hidden" name={name} value={picker.chosen ?? ''} />}
    </>
  )
}

/**
 * The trigger, which a style draws inside it: Base UI's Popover trigger, rendered as the
 * control of the field it is in (a `<button>`), so the field's label names it, its hint and
 * error describe it, and its checks see the day chosen. It is not checked as the calendar
 * takes the focus from it, only as it is left for anything else. What it is further handed
 * (a style's TruncateTrigger round it, which shows the day whole while it is cut) it passes on
 * to the button, with the ref.
 */
export function DatePickerTrigger(
  props: Pick<DatePickerProps, 'disabled' | 'name' | 'aria-label'> &
    React.ComponentProps<'button'> & {
      picker: ReturnType<typeof useDatePicker>
      className: string
      children: React.ReactNode
    },
) {
  const { picker, disabled = false, name, 'aria-label': label, className, children, ...handed } = props
  return (
    <Popover.Trigger
      {...mergeProps<'button'>(
        handed,
        clearKeys(picker.canClear, () => picker.choose(null)),
        {
          onBlur(event) {
            if (picker.open) event.preventBaseUIHandler()
          },
        },
      )}
      disabled={disabled}
      role="combobox"
      aria-label={label}
      className={className}
      render={
        <Field.Control value={picker.chosen ?? ''} disabled={disabled} name={name} render={<button type="button" />} />
      }
    >
      {children}
    </Popover.Trigger>
  )
}

/** One day on a calendar's page, and what a style draws it by. */
export interface CalendarDay {
  date: CalendarDate
  /** Its number in its month. */
  number: number
  /** It belongs to the month before or after the one shown. */
  outside: boolean
  today: boolean
  selected: boolean
  /** Outside `min` and `max`: it cannot be chosen, nor reached by the keys. */
  disabled: boolean
  /** Where the keyboard is on the grid: the one day Tab stops at. */
  focused: boolean
}

/**
 * A month's calendar, as every style's picker builds it: the day the keyboard is on (the day
 * chosen, or today, within the bounds), the page it is in, and what the keys and the steps do
 * to it. A style draws `weeks` in `grid`'s `<table>`, each day a `cell` holding the `day`
 * button (`data-selected` on the day chosen, for the style's sheets), its `caption` naming the
 * grid, and the steps as buttons. Every month is shown in six weeks (`weeksOf`), so a step to
 * another month moves neither the steps nor the card, and a day of a month either side is
 * chosen by a press where it stands, the page staying as it is under the pointer; the keys
 * turn the page to the month of the day they reach. Each time the calendar opens, the
 * keyboard is put back on the day chosen, or today; the focus follows it to the day it moves
 * to, and lands on it as the calendar opens. `popup` is for the Popover's popup the calendar is
 * drawn in: it names it (`Labels.pickDate`), puts the focus there, and gives it back as a
 * popup's is given back (`useFinalFocus`).
 */
export function useCalendar(options: {
  /** Whether the calendar is open: it stays drawn while it closes, and may be opened again then. */
  open: boolean
  value: CalendarDate | null
  min?: CalendarDate | undefined
  max?: CalendarDate | undefined
  onChoose: (date: CalendarDate) => void
}) {
  const { open, value, min, max, onChoose } = options
  const labels = useLabels()
  const words = dateWords(labels.locale)
  const today = todayDate()
  const [focused, setFocused] = useState(() => clampDate(value ?? today, min, max))
  const [wasOpen, setWasOpen] = useState(open)
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setFocused(clampDate(value ?? today, min, max))
  }
  const focusRef = useRef<HTMLButtonElement>(null)
  const { ref, finalFocus } = useFinalFocus()
  const moved = useRef(false)
  const captionId = useId()
  const page = monthOf(focused)

  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    focusRef.current?.focus()
  })

  /** Puts the keyboard on a day, the nearest within the bounds; `follow` takes the focus there too. */
  const moveTo = (date: CalendarDate, follow: boolean) => {
    moved.current = follow
    setFocused(clampDate(date, min, max))
  }

  /** A step of so many months from the page shown, or null where every day there is out of bounds. */
  const step = (months: number, label: string) => {
    const target = addMonths(focused, months)
    const first = `${monthOf(target)}-01`
    const last = addDays(addMonths(first, 1), -1)
    const reachable = (min === undefined || last >= min) && (max === undefined || first <= max)
    return {
      'aria-label': label,
      disabled: !reachable,
      onClick: () => moveTo(target, false),
    }
  }

  const weekdays = Array.from({ length: 7 }, (_, column) => {
    const date = addDays(startOfWeek(today, labels.weekStart), column)
    return { short: labels.weekdays[(labels.weekStart + column) % 7] ?? '', long: words.weekday(date) }
  })

  const weeks: CalendarDay[][] = weeksOf(page, labels.weekStart).map((week) =>
    week.map((date) => ({
      date,
      number: Number(date.slice(8)),
      outside: monthOf(date) !== page,
      today: date === today,
      selected: date === value,
      disabled: !isWithin(date, min, max),
      focused: date === focused,
    })),
  )

  return {
    page,
    caption: { id: captionId, 'aria-live': 'polite' as const, children: words.month(page) },
    weekdays,
    weeks,
    previousMonth: step(-1, labels.previousMonth),
    nextMonth: step(1, labels.nextMonth),
    previousYear: step(-12, labels.previousYear),
    nextYear: step(12, labels.nextYear),
    popup: { 'aria-label': labels.pickDate, initialFocus: focusRef, ref, finalFocus },
    /** Today, where it may be chosen. */
    today: { disabled: !isWithin(today, min, max), onClick: () => onChoose(today) },
    grid: {
      role: 'grid' as const,
      'aria-labelledby': captionId,
      onKeyDown(event: React.KeyboardEvent) {
        const next = dateByKey(focused, event.key, event.shiftKey, labels.weekStart)
        if (next === null) return
        event.preventDefault()
        moveTo(next, true)
      },
    },
    cell: (day: CalendarDay) => ({ role: 'gridcell' as const, 'aria-selected': day.selected }),
    day: (day: CalendarDay) => ({
      type: 'button' as const,
      ref: day.focused ? focusRef : undefined,
      tabIndex: day.focused ? 0 : -1,
      disabled: day.disabled,
      'aria-label': words.day(day.date),
      'aria-current': day.today ? ('date' as const) : undefined,
      'data-selected': day.selected || undefined,
      onClick: () => onChoose(day.date),
      // The keyboard follows a day the pointer focuses in the month shown. A day of a month
      // either side turns no page: the press goes on to choose it where it stands.
      onFocus: () => {
        if (!day.focused && !day.outside) setFocused(day.date)
      },
    }),
  }
}

declare module './components' {
  interface Contract {
    DatePicker: DatePickerProps
  }
}
