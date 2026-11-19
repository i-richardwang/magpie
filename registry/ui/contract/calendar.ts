// A day of the calendar as every style reckons with it: written YYYY-MM-DD, as a form sends it
// and a native date input gives it, and never as a moment. A day is the same day in every time
// zone, so nothing here makes a `Date` of the viewer's: what is added and compared is the
// year, the month and the day, through `Date.UTC` where a month's length or a weekday is
// needed, and a day is written in words by `Intl` in UTC, where it cannot move. What is
// "today" is the one thing read from the viewer's clock: the day it is where they are.

/** A day written YYYY-MM-DD ("2026-11-18"). */
export type CalendarDate = string

/** A month written YYYY-MM ("2026-11"), the page a calendar shows. */
export type CalendarMonth = string

const pad = (value: number, length = 2) => String(value).padStart(length, '0')

/** The moment a day begins in UTC, which only `Intl` and the reckoning here are given. */
export function utcOf(date: CalendarDate) {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number)
  const moment = new Date(Date.UTC(2000, month - 1, day))
  moment.setUTCFullYear(year)
  return moment
}

/** The day a UTC moment falls on. */
const dateOf = (moment: Date): CalendarDate =>
  `${pad(moment.getUTCFullYear(), 4)}-${pad(moment.getUTCMonth() + 1)}-${pad(moment.getUTCDate())}`

/** A day written as it is meant, or null for anything else ("2026-02-30", "18/11/2026", ""). */
export function parseDate(text: string | null | undefined): CalendarDate | null {
  if (!text || !/^\d{4}-\d{2}-\d{2}$/.test(text)) return null
  return dateOf(utcOf(text)) === text ? text : null
}

/** The day so many days on (or back, below zero). */
export function addDays(date: CalendarDate, days: number): CalendarDate {
  const moment = utcOf(date)
  moment.setUTCDate(moment.getUTCDate() + days)
  return dateOf(moment)
}

/** The same day so many months on (or back), or the month's last where it is shorter: 31 January and a month is 28 or 29 February. */
export function addMonths(date: CalendarDate, months: number): CalendarDate {
  const [year = 0, month = 1, day = 1] = date.split('-').map(Number)
  const first = utcOf(`${pad(year, 4)}-${pad(month)}-01`)
  first.setUTCMonth(first.getUTCMonth() + months)
  const last = new Date(first)
  last.setUTCMonth(last.getUTCMonth() + 1, 0)
  first.setUTCDate(Math.min(day, last.getUTCDate()))
  return dateOf(first)
}

/** The weekday a day falls on, 0 for Sunday to 6 for Saturday. */
export const weekdayOf = (date: CalendarDate) => utcOf(date).getUTCDay()

/** The first day of the week a day is in, a week beginning on `weekStart` (0 for Sunday). */
export const startOfWeek = (date: CalendarDate, weekStart: number) =>
  addDays(date, -((weekdayOf(date) - weekStart + 7) % 7))

/** The last day of the week a day is in. */
export const endOfWeek = (date: CalendarDate, weekStart: number) => addDays(startOfWeek(date, weekStart), 6)

/**
 * Where a key moves the keyboard from a day on a calendar's grid: the arrow keys a day or a
 * week, Page Up and Page Down a month (with Shift, a year), Home and End to the first and last
 * day of its week. Null for any other key.
 */
export function dateByKey(date: CalendarDate, key: string, shift: boolean, weekStart: number): CalendarDate | null {
  switch (key) {
    case 'ArrowLeft':
      return addDays(date, -1)
    case 'ArrowRight':
      return addDays(date, 1)
    case 'ArrowUp':
      return addDays(date, -7)
    case 'ArrowDown':
      return addDays(date, 7)
    case 'PageUp':
      return addMonths(date, shift ? -12 : -1)
    case 'PageDown':
      return addMonths(date, shift ? 12 : 1)
    case 'Home':
      return startOfWeek(date, weekStart)
    case 'End':
      return endOfWeek(date, weekStart)
    default:
      return null
  }
}

/** The month a day is in. */
export const monthOf = (date: CalendarDate): CalendarMonth => date.slice(0, 7)

/**
 * The weeks a month's page shows, each seven days from `weekStart`: the weeks it spans, the
 * days of the months either side filling the first and the last, or always six (`fixed`), so a
 * calendar keeps its height from month to month.
 */
export function weeksOf(month: CalendarMonth, weekStart: number, fixed = false): CalendarDate[][] {
  const first = startOfWeek(`${month}-01`, weekStart)
  const last = endOfWeek(addDays(addMonths(`${month}-01`, 1), -1), weekStart)
  const weeks: CalendarDate[][] = []
  for (let start = first; weeks.length < 6 && (fixed || start <= last); start = addDays(start, 7)) {
    weeks.push(Array.from({ length: 7 }, (_, offset) => addDays(start, offset)))
  }
  return weeks
}

/** Whether a day lies within the bounds given, each one in; written YYYY-MM-DD, days compare as text. */
export const isWithin = (date: CalendarDate, min?: CalendarDate | undefined, max?: CalendarDate | undefined) =>
  (min === undefined || date >= min) && (max === undefined || date <= max)

/** The day nearest to the one given within the bounds. */
export function clampDate(date: CalendarDate, min?: CalendarDate | undefined, max?: CalendarDate | undefined) {
  if (min !== undefined && date < min) return min
  if (max !== undefined && date > max) return max
  return date
}

/** The day it is where the viewer is. */
export const todayDate = (now = new Date()): CalendarDate =>
  `${pad(now.getFullYear(), 4)}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`

/**
 * A day or a month in words, by `Intl` in the language given (Labels.locale): `month` names a
 * month's page ("November 2026", "2026年11月"), `weekday` a weekday in full (a column's name
 * to a screen reader), `day` a day in full (a day's name), and `short` with `options` any
 * other way a style writes one.
 */
export function dateWords(locale: string) {
  const format = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: 'UTC' })
  const month = format({ year: 'numeric', month: 'long' })
  const weekday = format({ weekday: 'long' })
  const day = format({ dateStyle: 'full' })
  return {
    month: (page: CalendarMonth) => month.format(utcOf(`${page}-01`)),
    weekday: (date: CalendarDate) => weekday.format(utcOf(date)),
    day: (date: CalendarDate) => day.format(utcOf(date)),
    short: (date: CalendarDate, options: Intl.DateTimeFormatOptions) => format(options).format(utcOf(date)),
  }
}
