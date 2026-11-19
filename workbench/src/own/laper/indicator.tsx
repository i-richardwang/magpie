import { Avatar } from '../../../../registry/ui/laper/avatar'
import { Swatch } from '../../../../registry/ui/laper/color'
import { RankKey } from '../../../../registry/ui/laper/indicator'
import { PaneItem, PaneList } from '../../../../registry/ui/laper/pane-list'
import { Case } from '../../demo'

const WRITERS = [
  { name: 'Ada Lin', joined: 'Joined 214 days ago', words: '41,200 words this week' },
  { name: 'Sam Reyes', joined: 'Joined 96 days ago', words: '28,950 words this week' },
  { name: 'Kim Osei', joined: 'Joined 58 days ago', words: '17,400 words this week' },
  { name: 'Noor Haddad', joined: 'Joined 12 days ago', words: '9,120 words this week' },
]

export const title = 'Marks'

const SUFFIXES: Record<string, string> = { one: 'st', two: 'nd', few: 'rd', other: 'th' }
const RULES = new Intl.PluralRules('en', { type: 'ordinal' })
/** A place as English writes it: 1st, 2nd, 3rd, 4th. */
const ordinal = (place: number) => `${place}${SUFFIXES[RULES.select(place)]}`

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
      <Case title="Rank" note="A place in an order: gold, silver and bronze for the first three, grey past them.">
        {[1, 2, 3, 4, 12].map((place) => (
          <RankKey key={place} place={place} aria-label={`${ordinal(place)} in order`} />
        ))}
      </Case>
      <Case
        title="Ranked entries"
        note="A PaneItem's rank (laper's own) before its avatar, as Laper's leaderboard lists its writers."
        layout="stack"
      >
        <div className="w-80 rounded-lg border border-line bg-page">
          <PaneList aria-label="Writers this week">
            {WRITERS.map((writer, index) => (
              <PaneItem
                key={writer.name}
                rank={<RankKey place={index + 1} aria-label={`${ordinal(index + 1)} in order`} />}
                avatar={<Avatar name={writer.name} />}
                title={writer.name}
                description={writer.joined}
              >
                {writer.words}
              </PaneItem>
            ))}
          </PaneList>
        </div>
      </Case>
    </>
  )
}
