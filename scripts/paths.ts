// How the motion check (motion.ts) judges the path an element took while it moved, from where it
// was drawn in each frame: on each axis, its place across and down and its width and height, it
// may not go back on itself further than a spring settles, nor leap in one frame to where it then
// glides on from; and the page may not stop drawing for longer than a person sees as a stall,
// what the watch spent reading the page not counted.

/** Where an element was drawn in one frame, and how big, in CSS px. */
export type Box = readonly [x: number, y: number, width: number, height: number]

const AXES = ['x', 'y', 'width', 'height'] as const
export type Axis = (typeof AXES)[number]

/** What an element did wrong on one axis while it moved. */
export type Fault =
  | {
      how: 'back'
      axis: Axis
      /** Where it was drawn first, at each turn, and last, in px. */
      through: number[]
      /** How much further it went than from where it started to where it ended, in px. */
      over: number
    }
  | {
      how: 'leap'
      axis: Axis
      /** How far it went in the one frame, in px. */
      by: number
      /** How long that frame was, in ms. */
      in: number
      /** How many times as fast as in the next frame. */
      times: number
    }

/** A time the page drew nothing. */
export interface Stall {
  /** When it began, in ms from the first frame watched. */
  after: number
  /** How long no frame was drawn, in ms. */
  lasting: number
}

/** How much further than its net travel a path may go before it is taken to go back on itself: this many px, or… */
const BACK_LEAST = 6
/** …this share of the net travel, whichever is more, so a popup or a press settles with a spring. */
const BACK_SHARE = 0.3

/** A step no longer than this is never a leap, nor does a glide after one that goes no further make it one: a few pixels are not seen. */
const LEAP_LEAST = 12
/**
 * How many times as fast as the next frame a step faster than the last must be to be a leap: an
 * ease only slows after its fastest frame, and never so much from one frame to the next.
 */
const LEAP_TIMES = 3
/**
 * A step shorter than this is a halt, in px: a row that scrolls holds what it shows at its end while
 * its width changes, within a pixel, as it scrolls by whole ones.
 */
const HALT = 1
/**
 * How many times as long as the next a frame is that frames were dropped in, whose step is not
 * judged a leap: an ease-out's first frames run together are as fast as one.
 */
const DROPPED = 1.5

/** The longest a page may go without drawing a frame, in ms: three frames at 60 a second. */
const STALL = 50

/**
 * The frames drawn, as the place of the first sample of each in `clocks`: a sample whose clock is
 * the last one's read the same frame, its wait having run after the next frame began.
 */
export function drawnFrames(clocks: readonly number[]) {
  return clocks.flatMap((clock, at) => (at > 0 && clock === clocks[at - 1] ? [] : [at]))
}

/**
 * The stretches of `frames` in which the element was drawn on one line, each its frames in order:
 * a step both across and down further than a leap's least goes to another line, as words and what
 * stands among them wrap, and the path on each line is its own.
 */
function runs(frames: readonly number[], boxes: readonly (Box | null)[]) {
  const all: number[][] = []
  let run: number[] = []
  for (const frame of frames) {
    const box = boxes[frame]
    const last = run.length > 0 ? boxes[run.at(-1)!] : null
    const wrapped = box && last && Math.abs(box[0] - last[0]) > LEAP_LEAST && Math.abs(box[1] - last[1]) > LEAP_LEAST
    if (run.length > 0 && (!box || wrapped)) {
      all.push(run)
      run = []
    }
    if (box) run.push(frame)
  }
  if (run.length > 0) all.push(run)
  return all
}

/** Where a path starts, turns and ends. */
function turnsOf(values: readonly number[]) {
  const turns = [values[0]!]
  let way = 0
  for (let at = 1; at < values.length; at++) {
    const step = values[at]! - values[at - 1]!
    if (step === 0) continue
    if (way !== 0 && Math.sign(step) !== way) turns.push(values[at - 1]!)
    way = Math.sign(step)
  }
  turns.push(values.at(-1)!)
  return turns.map(Math.round)
}

/** What is wrong with the path one axis took: going back on itself, and the greatest leap. */
function faultsOnAxis(axis: Axis, values: readonly number[], clocks: readonly number[]): Fault[] {
  const faults: Fault[] = []
  const steps = values.slice(1).map((value, at) => value - values[at]!)
  const travelled = steps.reduce((sum, step) => sum + Math.abs(step), 0)
  const net = Math.abs(values.at(-1)! - values[0]!)
  if (travelled - net > Math.max(BACK_LEAST, BACK_SHARE * net))
    faults.push({ how: 'back', axis, through: turnsOf(values), over: Math.round(travelled - net) })
  let leap: Extract<Fault, { how: 'leap' }> | null = null
  for (let at = 0; at + 1 < steps.length; at++) {
    const [step, next] = [steps[at]!, steps[at + 1]!]
    if (Math.abs(step) <= LEAP_LEAST || Math.abs(next) < HALT || Math.sign(next) !== Math.sign(step)) continue
    // It glides on the same way past the next frame, far enough to be seen: a leap, not a jump to
    // where it rests, nor a halt, as at the edge of what cuts it off or at its widest.
    if ((values.at(-1)! - values[at + 2]!) * Math.sign(step) <= LEAP_LEAST) continue
    const [time, nextTime] = [clocks[at + 1]! - clocks[at]!, clocks[at + 2]! - clocks[at + 1]!]
    if (time > DROPPED * nextTime) continue
    const speed = Math.abs(step) / time
    const last = at > 0 && Math.sign(steps[at - 1]!) === Math.sign(step) ? steps[at - 1]! : 0
    if (at > 0 && speed <= Math.abs(last) / (clocks[at]! - clocks[at - 1]!)) continue
    const times = speed / (Math.abs(next) / nextTime)
    if (times >= LEAP_TIMES && Math.abs(step) > (leap?.by ?? 0))
      leap = {
        how: 'leap',
        axis,
        by: Math.round(Math.abs(step)),
        in: Math.round(time),
        times: Math.round(times * 10) / 10,
      }
  }
  if (leap) faults.push(leap)
  return faults
}

/**
 * What an element did wrong while it moved, `boxes` being where it was drawn as each of `clocks`
 * was read, `null` where it was not drawn: each stretch in which it was drawn judged alone, over
 * the frames drawn.
 */
export function faultsOf(clocks: readonly number[], boxes: readonly (Box | null)[]): Fault[] {
  return runs(drawnFrames(clocks), boxes).flatMap((run) => {
    const times = run.map((frame) => clocks[frame]!)
    return AXES.flatMap((axis, index) =>
      faultsOnAxis(
        axis,
        run.map((frame) => boxes[frame]![index]!),
        times,
      ),
    )
  })
}

/**
 * Every time the page went longer than a stall without drawing a frame, from the first of
 * `clocks`, less how long the watch spent reading it in between (`spent`, in ms, for each of
 * `clocks`).
 */
export function stallsOf(clocks: readonly number[], spent: readonly number[]): Stall[] {
  const frames = drawnFrames(clocks)
  return frames.slice(1).flatMap((frame, at) => {
    const before = frames[at]!
    const reading = spent.slice(before, frame).reduce((sum, ms) => sum + ms, 0)
    const lasting = clocks[frame]! - clocks[before]! - reading
    return lasting > STALL
      ? [{ after: Math.round(clocks[before]! - clocks[frames[0]!]!), lasting: Math.round(lasting) }]
      : []
  })
}
