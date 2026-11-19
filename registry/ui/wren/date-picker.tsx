import { Popover as BasePopover } from '@base-ui/react/popover'
import { clsx } from 'clsx'
import { Calendar, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, X } from 'lucide-react'

import { dateWords } from '../contract/calendar'
import type { DatePickerProps } from '../contract/date-picker'
import { DatePickerRoot, DatePickerTrigger, useCalendar, useDatePicker } from '../contract/date-picker'
import { useLabels } from '../contract/labels'

// One day, chosen from a calendar, drawn by styles/wren/components/date-picker.css: a field in
// the look of wren's select, the day written YYYY-MM-DD and a calendar at its end, which a
// filled cross takes the place of under the pointer where the day may be cleared. It opens a
// card on the raised surface, 6px under it at its start: the month and the year between the
// steps a year and a month back and on, the weekdays, six weeks of round days, the chosen one
// filled in the ink, today's figure bold, and at its foot, Today.

/** The steps either side of the month's name, outermost first: a year, then a month. */
function Steps(props: { calendar: ReturnType<typeof useCalendar>; side: 'back' | 'on' }) {
  const { calendar, side } = props
  const year = side === 'back' ? calendar.previousYear : calendar.nextYear
  const month = side === 'back' ? calendar.previousMonth : calendar.nextMonth
  const yearButton = (
    <button key="year" type="button" {...year} className="wren-date-picker-step">
      {side === 'back' ? <ChevronsLeft aria-hidden="true" size={16} /> : <ChevronsRight aria-hidden="true" size={16} />}
    </button>
  )
  const monthButton = (
    <button key="month" type="button" {...month} className="wren-date-picker-step">
      {side === 'back' ? <ChevronLeft aria-hidden="true" size={16} /> : <ChevronRight aria-hidden="true" size={16} />}
    </button>
  )
  return side === 'back' ? [yearButton, monthButton] : [monthButton, yearButton]
}

/**
 * The month's name as the language orders a short month and its year ("Nov 2026", "2026年
 * 11月"), each set apart; read out whole, as the grid's name.
 */
function Caption(props: { calendar: ReturnType<typeof useCalendar> }) {
  const { calendar } = props
  const labels = useLabels()
  const parts = new Intl.DateTimeFormat(labels.locale, { year: 'numeric', month: 'short', timeZone: 'UTC' })
    .formatToParts(new Date(Date.UTC(2000, Number(calendar.page.slice(5)) - 1, 15)))
    .filter((part) => part.type === 'year' || part.type === 'month')
  const words = dateWords(labels.locale)
  const first = `${calendar.page}-01`
  return (
    <div className="wren-date-picker-caption">
      <span className="sr-only" {...calendar.caption} />
      {parts.map((part) => (
        <span key={part.type} aria-hidden="true" className="wren-date-picker-caption-part">
          {part.type === 'year' ? words.short(first, { year: 'numeric' }) : words.short(first, { month: 'short' })}
        </span>
      ))}
    </div>
  )
}

/** The card: the head, the month's six weeks, and Today at its foot. */
function Card(props: { picker: ReturnType<typeof useDatePicker>; min?: string | undefined; max?: string | undefined }) {
  const { picker, min, max } = props
  const labels = useLabels()
  const calendar = useCalendar({
    open: picker.open,
    value: picker.chosen,
    min,
    max,
    onChoose: picker.choose,
    fixed: true,
  })
  return (
    <BasePopover.Popup aria-label={labels.pickDate} initialFocus={calendar.focusRef} className="wren-date-picker-popup">
      <div className="wren-date-picker-head">
        <Steps calendar={calendar} side="back" />
        <Caption calendar={calendar} />
        <Steps calendar={calendar} side="on" />
      </div>
      <div className="wren-date-picker-body">
        <table {...calendar.grid} className="wren-date-picker-grid">
          <thead>
            <tr>
              {calendar.weekdays.map((weekday) => (
                <th key={weekday.long} scope="col" abbr={weekday.long} className="wren-date-picker-weekday">
                  {weekday.short}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {calendar.weeks.map((week) => (
              <tr key={week[0]?.date}>
                {week.map((day) => (
                  <td
                    key={day.date}
                    {...calendar.cell(day)}
                    className={clsx('wren-date-picker-cell', day.outside && 'wren-date-picker-cell-outside')}
                  >
                    <button
                      {...calendar.day(day)}
                      data-selected={day.selected || undefined}
                      data-today={day.today || undefined}
                      className="wren-date-picker-day"
                    >
                      {day.number}
                    </button>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="wren-date-picker-foot">
        <button type="button" {...calendar.today} className="wren-date-picker-today">
          {labels.today}
        </button>
      </div>
    </BasePopover.Popup>
  )
}

/** The contract's DatePicker, drawn as wren's. */
export function DatePicker(props: DatePickerProps) {
  const { min, max, disabled = false, placeholder, name, className } = props
  const labels = useLabels()
  const picker = useDatePicker(props)
  return (
    <span className={clsx('wren-date-picker', picker.canClear && 'wren-date-picker-clearable', className)}>
      <DatePickerRoot picker={picker}>
        <DatePickerTrigger
          picker={picker}
          disabled={disabled}
          name={name}
          aria-label={props['aria-label']}
          className="wren-date-picker-trigger"
        >
          <span className="wren-date-picker-value" data-placeholder={picker.chosen === null || undefined}>
            {picker.chosen ?? placeholder ?? labels.pickDate}
          </span>
          <Calendar aria-hidden="true" size={14} className="wren-date-picker-icon" />
        </DatePickerTrigger>
        <BasePopover.Portal>
          <BasePopover.Positioner side="bottom" align="start" sideOffset={6} className="wren-date-picker-positioner">
            <Card picker={picker} min={min} max={max} />
          </BasePopover.Positioner>
        </BasePopover.Portal>
      </DatePickerRoot>
      {picker.canClear && (
        // Over the calendar, not in the trigger, as a button may not hold another. The keyboard
        // clears from the trigger, so this is for a pointer and is no stop for Tab; a press on
        // it leaves the focus where it was.
        <button
          type="button"
          tabIndex={-1}
          aria-label={labels.clear}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => picker.choose(null)}
          className="wren-date-picker-clear"
        >
          <X aria-hidden="true" size={10} />
        </button>
      )}
    </span>
  )
}
