import { Swatch } from '../../../../registry/ui/laper2/color'
import { Case } from '../../demo'

export const title = 'Swatch shades'

export default function SwatchShadesDemo() {
  return (
    <>
      <Case
        title="Swatch in shades"
        note="As deep as a drawing lays each step, and hatched where there is too little to shade (laper2's own `shade`); given no colour, the chart's first."
      >
        <Swatch shade="hatch" />
        {[0.3, 0.52, 0.74, 1].map((shade) => (
          <Swatch key={shade} shade={shade} />
        ))}
      </Case>
      <Case title="At the size that stands beside a title" note="The same steps at `md`.">
        <Swatch size="md" shade="hatch" />
        {[0.3, 0.52, 0.74, 1].map((shade) => (
          <Swatch key={shade} size="md" shade={shade} />
        ))}
      </Case>
    </>
  )
}
