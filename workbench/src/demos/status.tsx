import { useState } from 'react'

import type { Tone } from '../../../registry/ui/contract/tone'
import type { Style } from '../../../testing/styles'
import { Case } from '../demo'

export const title = 'Status'
export const group = 'Status'

const STATES: { tone: Tone; words: string }[] = [
  { tone: 'neutral', words: 'Idle' },
  { tone: 'info', words: 'Scheduled' },
  { tone: 'success', words: 'Sent' },
  { tone: 'warning', words: 'Late' },
  { tone: 'danger', words: 'Failed' },
]

const Ring = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M21 12a9 9 0 1 1-6.2-8.56" />
  </svg>
)

const Clock = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
)

/** A send whose state moves on with each press, to see the mark change in place. */
function Changing({ ui }: { ui: Style }) {
  const [at, setAt] = useState(0)
  const state = STATES[at % STATES.length] ?? { tone: 'neutral', words: 'Idle' }
  return (
    <>
      <div className="flex items-center gap-4">
        <ui.Status tone={state.tone}>{state.words}</ui.Status>
        <span className="flex items-center gap-2 text-ink">
          Weekly numbers <ui.Status tone={state.tone} aria-label={state.words} />
        </span>
      </div>
      <div className="flex items-center gap-3">
        <ui.Button onClick={() => setAt(at + 1)}>Next state</ui.Button>
        <span className="text-caption text-ink-2">Tone: {state.tone}</span>
      </div>
    </>
  )
}

export default function StatusDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case title="With words, every tone">
        {STATES.map(({ tone, words }) => (
          <ui.Status key={tone} tone={tone}>
            {words}
          </ui.Status>
        ))}
      </Case>
      <Case
        title="The mark alone, every tone"
        note="Named by aria-label, which every style also shows beside the mark while the pointer rests on it."
      >
        {STATES.map(({ tone, words }) => (
          <ui.Status key={tone} tone={tone} aria-label={words} />
        ))}
      </Case>
      <Case title="With an icon in the dot's place">
        <ui.Status tone="info" icon={<Ring />}>
          Sending
        </ui.Status>
        <ui.Status tone="warning" icon={<Clock />}>
          Waiting
        </ui.Status>
        {STATES.map(({ tone, words }) => (
          <ui.Status key={tone} tone={tone} icon={<Clock />}>
            {words}
          </ui.Status>
        ))}
      </Case>
      <Case title="The mark right after a name, in dense rows" layout="stack">
        {['Ada Lin', 'Sam Reyes', 'Kim Osei'].map((name, index) => (
          <span key={name} className="flex items-center gap-2 text-ink">
            {name}
            <ui.Status tone={index === 1 ? 'neutral' : 'success'} aria-label={index === 1 ? 'Offline' : 'Online'} />
          </span>
        ))}
      </Case>
      <Case
        title="A state that changes"
        note="A change is not announced; where it must be heard, the caller says it in a live region."
        layout="stack"
      >
        <Changing ui={ui} />
      </Case>
      <Case title="Longer words" layout="stack">
        <ui.Status tone="warning">Waiting for the finance export to arrive before sending</ui.Status>
      </Case>
    </>
  )
}
