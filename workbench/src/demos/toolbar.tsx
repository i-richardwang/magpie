import { useState } from 'react'

import type { Style } from '../../../testing/styles'
import { Case } from '../demo'

export const title = 'Toolbar'
export const group = 'Actions'

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d={d} />
  </svg>
)

const Fit = () => icon('M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5')
const ZoomOut = () => icon('M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-6-6M7 10h6')
const ZoomIn = () => icon('M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-6-6M7 10h6M10 7v6')
const Send = () => icon('M4 12l16-8-6 16-3-7-7-1z')
const Download = () => icon('M12 4v12M6 10l6 6 6-6M4 20h16')
const Trash = () => icon('M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3')

const ZOOMS = [50, 75, 100, 125, 150, 200]

const REPORTS = ['Weekly sales', 'Design reviews', 'Support tickets', 'Open orders']

function Zoom({ ui }: { ui: Style }) {
  const [step, setStep] = useState(2)
  return (
    <ui.Toolbar aria-label="Chart">
      <ui.ToolbarButton label="Fit to window" icon={<Fit />} onClick={() => setStep(2)} />
      <ui.ToolbarButton
        label="Zoom out"
        icon={<ZoomOut />}
        disabled={step === 0}
        onClick={() => setStep((current) => Math.max(0, current - 1))}
      />
      <span className="w-12 text-center text-caption tabular-nums text-ink-2">{ZOOMS[step]}%</span>
      <ui.ToolbarButton
        label="Zoom in"
        icon={<ZoomIn />}
        disabled={step === ZOOMS.length - 1}
        onClick={() => setStep((current) => Math.min(ZOOMS.length - 1, current + 1))}
      />
    </ui.Toolbar>
  )
}

function Far({ ui }: { ui: Style }) {
  return (
    <ui.Toolbar aria-label="Report">
      <ui.ToolbarButton label="Send now" icon={<Send />} />
      <span className="w-96 text-center text-caption text-ink-2">Weekly sales, sent every Monday</span>
      <ui.ToolbarButton label="Download" icon={<Download />} />
    </ui.Toolbar>
  )
}

function Selection({ ui }: { ui: Style }) {
  const [done, setDone] = useState('Two reports chosen.')
  return (
    <div className="relative grid gap-2 rounded-lg border border-line p-4 pt-16">
      <ui.Toolbar aria-label="Two chosen reports" className="absolute top-3 left-1/2 -translate-x-1/2">
        <ui.ToolbarButton label="Send now" icon={<Send />} onClick={() => setDone('Both reports were sent.')} />
        <ui.ToolbarButton
          label="Download"
          icon={<Download />}
          onClick={() => setDone('Both reports were downloaded.')}
        />
        <ui.ToolbarButton label="Delete" icon={<Trash />} disabled />
      </ui.Toolbar>
      {REPORTS.map((report, index) => (
        <p key={report} className={index < 2 ? 'text-ink' : 'text-ink-2'}>
          {index < 2 ? '● ' : '○ '}
          {report}
        </p>
      ))}
      <p className="text-caption text-ink-2">{done}</p>
    </div>
  )
}

export default function ToolbarDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case
        title="Over a chart"
        note="Tab reaches it once; the arrow keys move between its buttons, reaching a disabled one too. Each is named in a tooltip, which a style may carry from button to button."
      >
        <Zoom ui={ui} />
      </Case>
      <Case
        title="Buttons far apart"
        note="Two buttons of one toolbar more than 280px apart: a tooltip carried between them would cross the page."
        layout="stack"
      >
        <Far ui={ui} />
      </Case>
      <Case
        title="Floating over a list"
        note="Where it floats is the page's; here it acts on the reports chosen below it. Delete is disabled, and still reached by the arrow keys."
        layout="stack"
      >
        <Selection ui={ui} />
      </Case>
    </>
  )
}
