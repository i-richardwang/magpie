import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'

export const title = 'Text link'
export const group = 'Actions'

const RUNS = [
  { id: 'r-1042', name: 'Weekly churn, every plan and every region since the spring', owner: 'Data team' },
  { id: 'r-1043', name: 'Pipeline health', owner: 'Sales ops' },
]

export default function TextLinkDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case title="In running text" note="In the words' own type; marked as a link the style's way.">
        <p className="max-w-prose text-body text-ink">
          Read <ui.TextLink href="#/text-link">how reports are counted</ui.TextLink> first.
        </p>
      </Case>
      <Case title="In small grey type">
        <p className="text-caption text-ink-2">
          Was this page helpful? <ui.TextLink href="#/text-link">Let us know</ui.TextLink>
        </p>
      </Case>
      <Case title="A name in a table that opens its detail" note="Cut short where it does not fit." layout="wide">
        <ui.Table
          aria-label="Runs"
          empty="No runs"
          head={
            <>
              <ui.TableHead>Name</ui.TableHead>
              <ui.TableHead>Owner</ui.TableHead>
            </>
          }
        >
          {RUNS.map((run) => (
            <ui.TableRow key={run.id}>
              <ui.TableCell>
                <ui.TextLink href="#/text-link" className="block max-w-80 truncate">
                  {run.name}
                </ui.TextLink>
              </ui.TableCell>
              <ui.TableCell>{run.owner}</ui.TableCell>
            </ui.TableRow>
          ))}
        </ui.Table>
      </Case>
    </>
  )
}
