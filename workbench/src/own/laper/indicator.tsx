import { Swatch } from '../../../../registry/ui/laper/color'
import { RankKey } from '../../../../registry/ui/laper/indicator'
import { Case } from '../../demo'

export const title = 'Marks'

export default function IndicatorDemo() {
  return (
    <>
      <Case
        title="Swatch in shades"
        note="As deep as a drawing lays each step, and hatched where there is too little to shade (a Swatch's shade, laper's own)."
      >
        <Swatch shade="hatch" />
        {[0.3, 0.52, 0.74, 1].map((shade) => (
          <Swatch key={shade} shade={shade} />
        ))}
      </Case>
      <Case title="Rank" note="A place in an order; the active one in the brand.">
        <RankKey active aria-label="1st in order">
          #1
        </RankKey>
        {[4, 5, 12].map((rank) => (
          <RankKey key={rank} active={false} aria-label={`${rank}th in order`}>
            #{rank}
          </RankKey>
        ))}
      </Case>
    </>
  )
}
