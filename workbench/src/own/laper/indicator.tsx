import { Kbd, RankKey, Swatch } from '../../../../registry/ui/laper/indicator'
import { Case } from '../../demo'

export const title = 'Marks'

const COLORS = [
  { name: 'Data', color: 'var(--color-data)' },
  { name: 'Info', color: 'var(--color-info)' },
  { name: 'Warning', color: 'var(--color-warning)' },
  { name: 'Danger', color: 'var(--color-danger)' },
]

export default function IndicatorDemo() {
  return (
    <>
      <Case title="Swatch" note="The colour a series is drawn in, beside its name.">
        {COLORS.map((each) => (
          <span key={each.name} className="flex items-center gap-1.5 font-mono text-readout text-ink-2">
            <Swatch color={each.color} />
            {each.name}
          </span>
        ))}
      </Case>
      <Case title="Swatch beside a title" note="The larger size, by a dialog's title.">
        <span className="flex items-center gap-2 text-headline">
          <Swatch size="md" />
          North
        </span>
      </Case>
      <Case title="Shades" note="As deep as a drawing lays each step, and hatched where there is too little to shade.">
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
      <Case title="Keys" note="The keys to press, joined when held together.">
        <Kbd keys={['mod', 'K']} />
        <Kbd keys={['Enter']} />
      </Case>
    </>
  )
}
