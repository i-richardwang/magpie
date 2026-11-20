import { act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, vi } from 'vitest'

// What waits on time (a toast's stay, a tooltip's rest, a copy's mark, a search's pause) is
// tested on the test's own clock. It runs on as time does, so what waits a frame or a promise
// still settles, and a test steps it ahead to reach a time without waiting for it.

/** Gives each test in the file that calls this a clock of its own; the setup puts the real one back. */
export function fakeClock() {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })
}

/** A user whose pauses, between one key or press and the next, step the test's clock. */
export const clockedUser = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

/** Steps the test's clock by `ms`, running what fell due in that time and what that set going. */
export const advance = (ms: number) =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })
