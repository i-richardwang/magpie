import { useEffect, useState } from 'react'

// RollingFigure is Laper's RollingNumber, drawn by styles/laper2/components/rolling-figure.css:
// each digit a tape of the ten, rolled to its value in a window a line and a fifth tall, masked
// at its top and bottom; a digit that changes rolls, the ones to its right first, a beat of 26ms
// to each place up to the fifth; what is not a digit (a sign, a separator, a unit) stands still.
// A place that comes or goes fades as it does. The figure is read once, whole, as it is written.

const DIGIT = /\d/

/** The ten a tape holds, in order. */
const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']

/** How far a place stands from the figure's end, which delays its roll, up to the fifth (Laper's cap of 4). */
const MOST_PLACES = 4

/**
 * A figure whose digits roll to their new values when it changes, as Laper's credit balances
 * do; on first appearance it rolls up from `from` ("0" unless given), a frame after it is set,
 * as Laper's figures start from their placeholder. Set still where motion is reduced (the
 * sheet ends the roll at once). laper2's own.
 */
export function RollingFigure({ text, from = '0' }: { text: string; from?: string | undefined }) {
  const [shown, setShown] = useState(from)
  useEffect(() => {
    const frame = requestAnimationFrame(() => setShown(text))
    return () => cancelAnimationFrame(frame)
  }, [text])
  const characters = Array.from(shown)
  return (
    <span className="laper2-rolling-figure">
      <span className="sr-only">{text}</span>
      {characters.map((character, index) => {
        // Places are counted from the figure's end, so a digit keeps its place as the figure grows.
        const place = characters.length - 1 - index
        return DIGIT.test(character) ? (
          <span key={place} aria-hidden="true" className="laper2-rolling-figure-digit">
            <span
              className="laper2-rolling-figure-tape"
              style={
                {
                  '--laper2-rolling-figure-digit': character,
                  '--laper2-rolling-figure-place': Math.min(place, MOST_PLACES),
                } as React.CSSProperties
              }
            >
              {DIGITS.map((digit) => (
                <span key={digit} className="laper2-rolling-figure-cell">
                  {digit}
                </span>
              ))}
            </span>
          </span>
        ) : (
          <span key={place} aria-hidden="true" className="laper2-rolling-figure-sign">
            {character === ' ' ? ' ' : character}
          </span>
        )
      })}
    </span>
  )
}
