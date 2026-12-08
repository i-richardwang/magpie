import type { Style } from '../../../registry/ui/contract/components'
import type { Tone } from '../../../registry/ui/contract/tone'
import { Case, Icon } from '../demo'

export const title = 'Tag'
export const group = 'Status'

const TONES: { tone: Tone; words: string }[] = [
  { tone: 'neutral', words: 'Draft' },
  { tone: 'info', words: 'Beta' },
  { tone: 'success', words: 'Shared' },
  { tone: 'warning', words: 'Dry run' },
  { tone: 'danger', words: 'Expired' },
]

const Lock = () => (
  <Icon>
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </Icon>
)

export default function TagDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case title="Every tone" note="neutral unless given; the words say what the tone only colours.">
        {TONES.map(({ tone, words }) => (
          <ui.Tag key={tone} tone={tone}>
            {words}
          </ui.Tag>
        ))}
      </Case>
      <Case title="With an icon">
        <ui.Tag icon={<Lock />}>Private</ui.Tag>
        {TONES.map(({ tone, words }) => (
          <ui.Tag key={tone} tone={tone} icon={<Lock />}>
            {words}
          </ui.Tag>
        ))}
      </Case>
      <Case title="Beside a title or a name" note="A row with a tag should be as tall as one without." layout="stack">
        <h3 className="flex items-center gap-2 text-title text-ink">
          Weekly numbers <ui.Tag tone="info">Beta</ui.Tag>
        </h3>
        <p className="flex items-center gap-2 text-ink">
          Monthly review <ui.Tag>Draft</ui.Tag>
        </p>
        <p className="text-ink">Pipeline health, with no tag, for comparison</p>
        <p className="flex items-center gap-2 text-caption text-ink-2">
          Sending to Sales <ui.Tag tone="warning">Dry run</ui.Tag>
        </p>
      </Case>
      <Case title="With a title of its own" note="What a span takes reaches it: here a title, shown under the pointer.">
        <ui.Tag title="Shared with Design and Sales" tone="success">
          Shared
        </ui.Tag>
      </Case>
      <Case title="Longer words" note="A tag is a word or two; this shows how a longer one is held." layout="stack">
        <p className="flex items-center gap-2 text-ink">
          Churn by plan <ui.Tag tone="info">Waiting for the finance export</ui.Tag>
        </p>
      </Case>
      <Case
        title="Many in a narrow row"
        note="Tags in a row a phone's column wide go on to the next line, and one longer than the row stays inside it, its words cut and shown whole on demand."
        layout="stack"
      >
        <div className="flex w-56 max-w-full flex-wrap gap-2">
          {[...TONES, ...TONES].map(({ tone, words }, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: each tone shows twice, once plain and once with its icon
            <ui.Tag key={index} tone={tone} icon={index >= TONES.length ? <Lock /> : undefined}>
              {words}
            </ui.Tag>
          ))}
          <ui.Tag tone="warning" icon={<Lock />}>
            Waiting for the finance export to arrive
          </ui.Tag>
        </div>
        <p className="flex w-56 max-w-full flex-wrap items-center gap-2 text-ink">
          Quarterly revenue by region <ui.Tag tone="info">Beta</ui.Tag>
          <ui.Tag>Draft</ui.Tag>
          <ui.Tag tone="success">Shared with Design and Sales</ui.Tag>
        </p>
      </Case>
    </>
  )
}
