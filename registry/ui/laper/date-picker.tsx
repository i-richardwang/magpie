import { Popover as BasePopover } from '@base-ui/react/popover'

import { dateWords } from '../contract/calendar'
import type { CalendarDay, DatePickerProps } from '../contract/date-picker'
import { DatePickerRoot, DatePickerTrigger, useCalendar, useDatePicker } from '../contract/date-picker'
import { useLabels } from '../contract/labels'
import { CalendarIcon, MonthBackIcon, MonthOnIcon } from './icons'
import { POPUP_LAYER } from './popup'
import { Truncate, TruncateTrigger } from './truncate'

// One day, chosen from a calendar, as Laper's location form picks a scouting day
// (Locations-D187woha.js: its DatePicker, and the shadcn Calendar it opens, on react-day-picker):
// a field showing the day as the language writes it in figures, the calendar icon before it,
// opening 6px under it, at its start, the popup's card holding one month and, at its foot,
// Today and Clear. The calendar is drawn at the 32px cells it is written for (--cell-size);
// Laper's own collapses them to their figures, as Tailwind 4 drops the variable's v3 syntax.
// Every month is shown in six weeks, the days either side in grey (D122).

/**
 * The field: Laper's date trigger, 36px on 12px corners, edged and lightly lifted on the page,
 * lit in the hover grey under the pointer while shut and kept on the page's colour while the
 * calendar is open, its edge the brand's then or while the keyboard is on it, and the danger's
 * once its field finds it wrong. The day is in medium weight and tabular figures, the
 * placeholder in the secondary ink at regular weight.
 */
const TRIGGER =
  'flex h-9 w-full items-center justify-between gap-2 rounded-xl border border-line bg-page px-3 text-caption shadow-sm transition-[background-color,border-color,box-shadow] duration-(--duration-quick) ease-standard not-data-disabled:not-data-popup-open:hover:bg-hover focus-visible:border-brand data-popup-open:border-brand data-invalid:border-danger data-disabled:cursor-not-allowed data-disabled:opacity-50'

/** A step to another month: 32px, its chevron 16px, lit in the hover grey; faded where it leads nowhere. */
const STEP =
  'absolute top-3 flex size-8 items-center justify-center rounded-md text-ink transition-colors duration-(--duration-fast) ease-standard select-none hover:bg-hover disabled:pointer-events-none disabled:opacity-50'

/**
 * A day: a 32px square on 6px corners, its figure 12px at regular weight, lit in the hover
 * grey under the pointer; the brand under the chosen one; the secondary ink for a day of the
 * months either side; faded to half where it cannot be chosen; the day the calendar's focus is
 * on, from the pointer or the keys, ringed 3px in the brand at half strength over its
 * neighbours, as Laper's calendar rings it (today, as it opens with nothing chosen); 1px in the
 * brand itself where the keys brought it there.
 */
const DAY =
  'flex size-8 items-center justify-center rounded-md text-caption leading-none font-normal transition-colors duration-(--duration-fast) ease-standard select-none not-data-selected:hover:bg-hover disabled:pointer-events-none disabled:opacity-50 focus:relative focus:z-(--layer-raised) focus:outline-none focus:ring-3 focus:ring-brand/50 focus-visible:ring-1 focus-visible:ring-brand data-selected:bg-brand data-selected:text-brand-ink'

/** The day picker's month: its caption between its steps, the weekdays, and its six weeks 4px apart, 12px in. */
function Calendar({ calendar }: { calendar: ReturnType<typeof useCalendar> }) {
  return (
    <div className="relative p-3">
      <div className="flex h-8 items-center justify-center px-8">
        <span {...calendar.caption} className="text-caption font-medium select-none" />
      </div>
      <button type="button" {...calendar.previousMonth} className={`${STEP} left-3`}>
        <MonthBackIcon />
      </button>
      <button type="button" {...calendar.nextMonth} className={`${STEP} right-3`}>
        <MonthOnIcon />
      </button>
      <table {...calendar.grid} className="mt-4 border-collapse">
        <thead>
          <tr className="flex">
            {calendar.weekdays.map((weekday) => (
              <th
                key={weekday.long}
                scope="col"
                abbr={weekday.long}
                className="w-8 rounded-md text-[0.8rem]/[1.5] font-normal text-ink-2 select-none"
              >
                {weekday.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {calendar.weeks.map((week) => (
            <tr key={week[0]?.date} className="mt-1 flex">
              {week.map((day) => (
                <td key={day.date} {...calendar.cell(day)} className={cellClass(day)}>
                  <button {...calendar.day(day)} className={DAY}>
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

/** Today's cell lit in the hover grey under its day; a day of the months either side in the secondary ink. */
const cellClass = (day: CalendarDay) =>
  `p-0 text-center ${day.today && !day.selected ? 'rounded-md bg-hover' : ''} ${day.outside ? 'text-ink-2' : 'text-ink'}`

/** The contract's DatePicker, drawn as Laper's. */
export function DatePicker(props: DatePickerProps) {
  const { min, max, disabled = false, name, className = '' } = props
  const labels = useLabels()
  const picker = useDatePicker(props)
  const shown =
    picker.chosen === null
      ? picker.placeholder
      : dateWords(labels.locale).format(picker.chosen, { year: 'numeric', month: '2-digit', day: '2-digit' })
  return (
    <span className={`block ${className}`}>
      <DatePickerRoot picker={picker} name={name}>
        <TruncateTrigger>
          <DatePickerTrigger
            picker={picker}
            disabled={disabled}
            name={name}
            aria-label={props['aria-label']}
            className={`${TRIGGER} ${picker.chosen === null ? 'font-normal text-ink-2' : 'font-medium text-ink'}`}
          >
            <span className="flex min-w-0 items-center gap-2 tabular-nums">
              <CalendarIcon className="size-3.5 shrink-0 text-ink-2" />
              <Truncate>{shown}</Truncate>
            </span>
          </DatePickerTrigger>
        </TruncateTrigger>
        <BasePopover.Portal>
          <BasePopover.Positioner side="bottom" align="start" sideOffset={6} className={POPUP_LAYER}>
            <Card picker={picker} min={min} max={max} />
          </BasePopover.Positioner>
        </BasePopover.Portal>
      </DatePickerRoot>
    </span>
  )
}

/** The popup's card: the month, and under a faint line, Today in the brand and, while a day may be cleared, Clear. */
function Card(props: { picker: ReturnType<typeof useDatePicker>; min?: string | undefined; max?: string | undefined }) {
  const { picker, min, max } = props
  const labels = useLabels()
  const calendar = useCalendar({ open: picker.open, value: picker.chosen, min, max, onChoose: picker.choose })
  return (
    <BasePopover.Popup {...calendar.popup} className="popup max-w-(--available-width) rounded-xl">
      <Calendar calendar={calendar} />
      <div className="flex items-center justify-between border-t border-line-soft px-3 py-2">
        <button
          type="button"
          {...calendar.today}
          className="text-micro font-medium text-brand hover:underline disabled:pointer-events-none disabled:opacity-50"
        >
          {labels.today}
        </button>
        {picker.canClear && (
          <button
            type="button"
            onClick={() => picker.choose(null)}
            className="text-micro font-medium text-ink-2 transition-colors duration-(--duration-fast) ease-standard hover:text-ink-danger"
          >
            {labels.clear}
          </button>
        )}
      </div>
    </BasePopover.Popup>
  )
}
