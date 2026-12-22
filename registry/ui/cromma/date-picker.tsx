import { Button as BaseButton } from '@base-ui/react/button'
import { Popover as BasePopover } from '@base-ui/react/popover'
import { clsx } from 'clsx'

import { dateWords } from '../contract/calendar'
import type { DatePickerProps } from '../contract/date-picker'
import { DatePickerRoot, DatePickerTrigger, useCalendar, useDatePicker } from '../contract/date-picker'
import { useLabels } from '../contract/labels'
import { BUTTON_ICON, GLYPH_BUTTON } from './button'
import { ClearButton } from './clear-button'
import { ChevronLeftGlyph, ChevronRightGlyph, Glyph } from './glyphs'
import { PopupArea } from './popup-area'
import { triggerBox } from './trigger'
import { Truncate, TruncateTrigger } from './truncate'

// One day, chosen from a calendar. The day stands on the key a choice is shown on
// (styles/cromma/parts/trigger.css), a calendar where its chevron would be, or the cross while the
// day may be cleared, so a narrow key keeps room for the day, and opens a month on a menu's card (menu.css), drawn by styles/cromma/components/date-picker.css: its name and the two
// steps as the usage page heads its range of days, every month in six weeks, and Today at its foot.

/** The month's name, the steps to the months either side, the weekdays and the six weeks. */
function Month({ calendar }: { calendar: ReturnType<typeof useCalendar> }) {
  const step = clsx(GLYPH_BUTTON, 'cromma-date-picker-step')
  return (
    <>
      <div className="cromma-date-picker-head">
        <span {...calendar.caption} className="cromma-date-picker-caption" />
        <BaseButton {...calendar.previousMonth} className={step}>
          <span className={BUTTON_ICON}>
            <ChevronLeftGlyph />
          </span>
        </BaseButton>
        <BaseButton {...calendar.nextMonth} className={step}>
          <span className={BUTTON_ICON}>
            <ChevronRightGlyph />
          </span>
        </BaseButton>
      </div>
      <table {...calendar.grid} className="cromma-date-picker-grid">
        <thead>
          <tr>
            {calendar.weekdays.map((weekday) => (
              <th key={weekday.long} scope="col" abbr={weekday.long} className="cromma-date-picker-weekday">
                {weekday.short}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {calendar.weeks.map((week) => (
            <tr key={week[0]?.date}>
              {week.map((day) => (
                <td key={day.date} {...calendar.cell(day)} className="cromma-date-picker-cell">
                  <button
                    {...calendar.day(day)}
                    className={clsx(
                      'cromma-date-picker-day',
                      day.outside && 'cromma-date-picker-day-outside',
                      day.today && 'cromma-date-picker-day-today',
                    )}
                  >
                    {day.number}
                  </button>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </>
  )
}

function Card(props: { picker: ReturnType<typeof useDatePicker>; min?: string | undefined; max?: string | undefined }) {
  const { picker, min, max } = props
  const labels = useLabels()
  const calendar = useCalendar({ open: picker.open, value: picker.chosen, min, max, onChoose: picker.choose })
  return (
    <BasePopover.Popup {...calendar.popup} className="cromma-menu-surface">
      <PopupArea>
        <div className="cromma-date-picker-body">
          <Month calendar={calendar} />
          <button type="button" {...calendar.today} className="cromma-date-picker-today">
            {labels.today}
          </button>
        </div>
      </PopupArea>
    </BasePopover.Popup>
  )
}

export function DatePicker(props: DatePickerProps) {
  const { min, max, disabled = false, name, className } = props
  const labels = useLabels()
  const picker = useDatePicker(props)
  const shown =
    picker.chosen === null
      ? picker.placeholder
      : dateWords(labels.locale).format(picker.chosen, { year: 'numeric', month: 'short', day: 'numeric' })
  return (
    <span className={clsx(triggerBox('md', picker.canClear), className)}>
      <DatePickerRoot picker={picker} name={name}>
        <TruncateTrigger>
          <DatePickerTrigger
            picker={picker}
            disabled={disabled}
            name={name}
            aria-label={props['aria-label']}
            className="cromma-trigger-control"
          >
            <span className="cromma-trigger-value" data-placeholder={picker.chosen === null || undefined}>
              <Truncate>{shown}</Truncate>
            </span>
            {!picker.canClear && (
              <span className="cromma-trigger-chevron">
                <Glyph d="M8 3v4m8-4v4M4 10h16M7 5h10a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3" />
              </span>
            )}
          </DatePickerTrigger>
        </TruncateTrigger>
        <BasePopover.Portal>
          <BasePopover.Positioner side="bottom" align="start" sideOffset={5} className="cromma-menu-positioner">
            <Card picker={picker} min={min} max={max} />
          </BasePopover.Positioner>
        </BasePopover.Portal>
      </DatePickerRoot>
      {picker.canClear && (
        // Over the key's end, not in it, as a button may not hold another.
        <ClearButton onClear={() => picker.choose(null)} className="cromma-trigger-clear" />
      )}
    </span>
  )
}
