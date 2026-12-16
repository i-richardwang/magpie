import { useState } from 'react'

import { Ruler } from '../../../../registry/ui/laper2/ruler'
import { Case } from '../../demo'

export const title = 'Ruler'

/** Twelve minutes, every fifth named, a step 45px wide: an arrangement's ruler. */
const MINUTES = [0, 5, 10].map((step) => ({ step, label: `${step}′` }))
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/** A year of weeks, each month's first week named. */
const WEEKS = MONTHS.map((label, index) => ({ step: Math.round((index * 52) / 12), label }))

export default function RulerDemo() {
  const [minute, setMinute] = useState<number | null>(null)
  const [week, setWeek] = useState<number | null>(20)
  return (
    <>
      <Case title="Nothing chosen" note="The ruler alone: a tick at each step, a taller named one at each mark.">
        <div style={{ width: 540 }}>
          <Ruler
            aria-label="Minute"
            steps={12}
            marks={MINUTES}
            value={minute}
            onValueChange={setMinute}
            valueText={(step) => `Minute ${step}`}
          />
        </div>
      </Case>
      <Case
        title="A step chosen"
        note="Pressed, dragged or stepped with the arrow keys; the step and its reach shaded."
        layout="wide"
      >
        <Ruler
          aria-label="Week"
          steps={52}
          marks={WEEKS}
          value={week}
          reach={1}
          onValueChange={setWeek}
          valueText={(step) => `Week ${step + 1}`}
        />
      </Case>
    </>
  )
}
