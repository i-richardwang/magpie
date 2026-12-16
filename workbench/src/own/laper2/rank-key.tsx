import { Avatar } from '../../../../registry/ui/laper2/avatar'
import { RankKey } from '../../../../registry/ui/laper2/indicator'
import { Row, RowList } from '../../../../registry/ui/laper2/row-list'
import { Case } from '../../demo'

export const title = 'RankKey'

const WRITERS = [
  { name: 'Ada Lin', words: '41,200 words' },
  { name: 'Sam Reyes', words: '28,950 words' },
  { name: 'Kim Osei', words: '17,400 words' },
  { name: 'Noor Haddad', words: '9,120 words' },
]

const SUFFIXES: Record<string, string> = { one: 'st', two: 'nd', few: 'rd', other: 'th' }
const RULES = new Intl.PluralRules('en', { type: 'ordinal' })
/** A place as English writes it: 1st, 2nd, 3rd, 4th. */
const ordinal = (place: number) => `${place}${SUFFIXES[RULES.select(place)]}`

export default function RankKeyDemo() {
  return (
    <>
      <Case
        title="Places"
        note="Gold, silver and copper for the first three, a pale grey past them, as Laper's leaderboard ranks."
      >
        {[1, 2, 3, 4, 12].map((place) => (
          <RankKey key={place} place={place} aria-label={`${ordinal(place)} in order`} />
        ))}
      </Case>
      <Case title="Beside a name" note="A leaderboard: the rank, then who, then how much." layout="wide">
        <RowList aria-label="This week's writers">
          {WRITERS.map((writer, index) => (
            <Row
              key={writer.name}
              label={
                <span className="flex items-center gap-2.5">
                  <RankKey place={index + 1} aria-label={`${ordinal(index + 1)} in order`} />
                  <Avatar name={writer.name} size="sm" />
                  {writer.name}
                </span>
              }
            >
              {writer.words}
            </Row>
          ))}
        </RowList>
      </Case>
    </>
  )
}
