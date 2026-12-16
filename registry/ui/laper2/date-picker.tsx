import { Popover as BasePopover } from '@base-ui/react/popover'
import { clsx } from 'clsx'
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react'

import { dateWords } from '../contract/calendar'
import type { DatePickerProps } from '../contract/date-picker'
import { DatePickerRoot, DatePickerTrigger, useCalendar, useDatePicker } from '../contract/date-picker'
import { useLabels } from '../contract/labels'
import { Truncate, TruncateTrigger } from './truncate'

// One day, chosen from a calendar, as Laper's DatePicker, drawn by styles/laper2/components/
// date-picker.css: a field showing the day as the language writes it in figures, the calendar
// before it, opening 6px under it at its start a card on Laper's menu surface that holds one
// month and, at its foot, Today and, where the day may be cleared, Clear. The calendar is
// drawn at the 32px cells its classes name, which Laper's own build drops; every month is
// shown in six weeks, the days either side in grey.

/** The month: its name between its steps, the weekdays, and its six weeks. */
function Month({ calendar }: { calendar: ReturnType<typeof useCalendar> }) {
  return (
    <div className="laper2-date-picker-month">
      <div className="laper2-date-picker-caption">
        <button type="button" {...calendar.previousMonth} className="laper2-date-picker-step">
          <ChevronLeft aria-hidden="true" />
        </button>
        <span {...calendar.caption} className="laper2-date-picker-caption-label" />
        <button type="button" {...calendar.nextMonth} className="laper2-date-picker-step">
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
      <table {...calendar.grid} className="laper2-date-picker-grid">
        <thead>
          <tr className="laper2-date-picker-week">
            {calendar.weekdays.map((weekday) => (
              <th key={weekday.long} scope="col" abbr={weekday.long} className="laper2-date-picker-weekday">
                {weekday.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {calendar.weeks.map((week) => (
            <tr key={week[0]?.date} className="laper2-date-picker-week">
              {week.map((day) => (
                <td
                  key={day.date}
                  {...calendar.cell(day)}
                  className={clsx(
                    'laper2-date-picker-cell',
                    day.outside && 'laper2-date-picker-cell-outside',
                    day.today && 'laper2-date-picker-cell-today',
                  )}
                >
                  <button {...calendar.day(day)} className="laper2-date-picker-day">
                    {day.number}
                  </button>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** The card: the month, and under a faint line, Today in the brand and, where the day may be cleared, Clear. */
function Card(props: { picker: ReturnType<typeof useDatePicker>; min?: string | undefined; max?: string | undefined }) {
  const { picker, min, max } = props
  const labels = useLabels()
  const calendar = useCalendar({ open: picker.open, value: picker.chosen, min, max, onChoose: picker.choose })
  return (
    <BasePopover.Popup
      {...calendar.popup}
      className="laper2-chassis laper2-menu-surface laper2-menu-pop laper2-date-picker-popup"
    >
      <Month calendar={calendar} />
      <div className="laper2-date-picker-foot">
        <button type="button" {...calendar.today} className="laper2-date-picker-today">
          {labels.today}
        </button>
        {picker.canClear && (
          <button type="button" onClick={() => picker.choose(null)} className="laper2-date-picker-clear">
            {labels.clear}
          </button>
        )}
      </div>
    </BasePopover.Popup>
  )
}

/** The contract's DatePicker, drawn as Laper's. */
export function DatePicker(props: DatePickerProps) {
  const { min, max, disabled = false, name, className } = props
  const labels = useLabels()
  const picker = useDatePicker(props)
  const shown =
    picker.chosen === null
      ? picker.placeholder
      : dateWords(labels.locale).format(picker.chosen, { year: 'numeric', month: '2-digit', day: '2-digit' })
  return (
    <span className={clsx('laper2-date-picker', className)}>
      <DatePickerRoot picker={picker} name={name}>
        <TruncateTrigger>
          <DatePickerTrigger
            picker={picker}
            disabled={disabled}
            name={name}
            aria-label={props['aria-label']}
            className="laper2-date-picker-trigger"
          >
            <Calendar aria-hidden="true" className="laper2-date-picker-icon" />
            <span className="laper2-date-picker-value" data-placeholder={picker.chosen === null || undefined}>
              <Truncate>{shown}</Truncate>
            </span>
          </DatePickerTrigger>
        </TruncateTrigger>
        <BasePopover.Portal>
          <BasePopover.Positioner side="bottom" align="start" sideOffset={6} className="laper2-menu-positioner">
            <Card picker={picker} min={min} max={max} />
          </BasePopover.Positioner>
        </BasePopover.Portal>
      </DatePickerRoot>
    </span>
  )
}
