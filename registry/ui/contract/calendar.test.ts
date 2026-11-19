import { describe, expect, test } from 'vitest'

import {
  addDays,
  addMonths,
  clampDate,
  dateByKey,
  dateWords,
  endOfWeek,
  isWithin,
  parseDate,
  startOfWeek,
  todayDate,
  weekdayOf,
  weeksOf,
} from './calendar'

describe('a calendar day', () => {
  test('is read only as it is meant', () => {
    expect(parseDate('2026-11-18')).toBe('2026-11-18')
    expect(parseDate('2028-02-29')).toBe('2028-02-29')
    expect(parseDate('2026-02-29')).toBeNull()
    expect(parseDate('2026-13-01')).toBeNull()
    expect(parseDate('18/11/2026')).toBeNull()
    expect(parseDate('')).toBeNull()
    expect(parseDate(null)).toBeNull()
  })

  test('steps by days across months and years', () => {
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29')
  })

  test('steps by months, kept to the last day of a shorter one', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28')
    expect(addMonths('2028-01-31', 1)).toBe('2028-02-29')
    expect(addMonths('2026-11-18', -12)).toBe('2025-11-18')
    expect(addMonths('2026-12-15', 1)).toBe('2027-01-15')
  })

  test('keeps a year before 100 as it is', () => {
    expect(addDays('0099-12-31', 1)).toBe('0100-01-01')
  })

  test('knows its weekday and its week, from either first day', () => {
    expect(weekdayOf('2026-11-18')).toBe(3)
    expect(startOfWeek('2026-11-18', 0)).toBe('2026-11-15')
    expect(endOfWeek('2026-11-18', 0)).toBe('2026-11-21')
    expect(startOfWeek('2026-11-15', 1)).toBe('2026-11-09')
    expect(endOfWeek('2026-11-15', 1)).toBe('2026-11-15')
  })

  test('lays a month out in the weeks it spans, or always six', () => {
    const weeks = weeksOf('2026-11', 0)
    expect(weeks).toHaveLength(5)
    expect(weeks[0]?.[0]).toBe('2026-11-01')
    expect(weeks[4]?.[6]).toBe('2026-12-05')
    const six = weeksOf('2026-11', 0, true)
    expect(six).toHaveLength(6)
    expect(six[5]?.[6]).toBe('2026-12-12')
    expect(weeksOf('2026-02', 1)[0]?.[0]).toBe('2026-01-26')
  })

  test('is kept within bounds', () => {
    expect(isWithin('2026-11-18', '2026-11-01', '2026-11-30')).toBe(true)
    expect(isWithin('2026-12-01', undefined, '2026-11-30')).toBe(false)
    expect(clampDate('2026-10-31', '2026-11-01')).toBe('2026-11-01')
    expect(clampDate('2026-12-31', undefined, '2026-11-30')).toBe('2026-11-30')
  })

  test('is moved by the keys of a grid', () => {
    expect(dateByKey('2026-11-18', 'ArrowRight', false, 0)).toBe('2026-11-19')
    expect(dateByKey('2026-11-18', 'ArrowUp', false, 0)).toBe('2026-11-11')
    expect(dateByKey('2026-11-18', 'PageDown', false, 0)).toBe('2026-12-18')
    expect(dateByKey('2026-11-18', 'PageUp', true, 0)).toBe('2025-11-18')
    expect(dateByKey('2026-11-18', 'Home', false, 1)).toBe('2026-11-16')
    expect(dateByKey('2026-11-18', 'End', false, 0)).toBe('2026-11-21')
    expect(dateByKey('2026-11-18', 'a', false, 0)).toBeNull()
  })

  test('is today where the viewer is', () => {
    expect(todayDate(new Date(2026, 10, 18, 23, 59))).toBe('2026-11-18')
  })

  test('is written in words in the language given, the same in every time zone', () => {
    const english = dateWords('en-US')
    expect(english.month('2026-11')).toBe('November 2026')
    expect(english.day('2026-11-18')).toBe('Wednesday, November 18, 2026')
    expect(english.weekday('2026-11-18')).toBe('Wednesday')
    expect(dateWords('zh-CN').month('2026-11')).toBe('2026年11月')
  })
})
