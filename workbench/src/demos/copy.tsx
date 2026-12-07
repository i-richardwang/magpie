import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'

export const title = 'CopyButton'
export const group = 'Actions'

export default function CopyDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case
        title="A button beside what it copies"
        note="A press copies the value whole and a toast says so (or that it failed); for two seconds the button is marked as having copied, which a style draws where its look has a mark for it."
      >
        <span className="font-mono text-ink">R-0412</span>
        <ui.CopyButton label="Report number" value="R-0412" />
      </Case>
      <Case title="Disabled">
        <span className="font-mono text-ink-2">R-0413</span>
        <ui.CopyButton label="Report number" value="R-0413" disabled />
      </Case>
      <Case title="In a row of a list" layout="stack">
        {['Weekly numbers', 'Monthly review', 'Quarterly revenue'].map((report, index) => (
          <div
            key={report}
            className="flex items-center justify-between gap-4 border-line border-b pb-2 last:border-b-0 last:pb-0"
          >
            <span className="text-ink">{report}</span>
            <span className="flex items-center gap-2 text-caption text-ink-2">
              R-04{20 + index}
              <ui.CopyButton label={`${report} number`} value={`R-04${20 + index}`} />
            </span>
          </div>
        ))}
      </Case>
      <Case title="A field to copy from" layout="stack">
        <ui.CopyField label="Install command" value="bunx shadcn add @magpie/button" />
        <ui.CopyField label="Link to this report" value="https://reports.example.com/r/0412" />
      </Case>
      <Case
        title="A value longer than its place"
        note="Cut short or scrolled, as the style draws it; the copy is always whole."
        layout="stack"
      >
        <ui.CopyField
          className="max-w-xs"
          label="API key"
          value="mgp_live_4f9c2a7e1b8d3f6a0c5e9b2d7a4f1c8e3b6d0a9f2c5e8b1d4a7f0c3e6b9d2a5f8c1e"
        />
        <ui.CopyField
          className="max-w-xs"
          label="Link to the quarterly revenue report for every region and team"
          value="https://reports.example.com/teams/design-and-sales/quarterly-revenue-by-region-team-and-product-line?period=2026-q3&view=chart"
        />
      </Case>
    </>
  )
}
