import type { Style } from '../../../registry/ui/contract/components'
import { useToast } from '../../../registry/ui/contract/toast'
import { Case } from '../demo'

export const title = 'Toast'
export const group = 'Overlays'

export default function ToastDemo({ ui }: { ui: Style }) {
  const toast = useToast()
  return (
    <>
      <Case
        title="Plain"
        note="It goes by itself after five seconds, or by its close button; F6 takes the keyboard to the stack."
      >
        <ui.Button onClick={() => toast({ title: 'Saved' })}>Save</ui.Button>
        <ui.Button onClick={() => toast({ title: 'Copied', description: 'Weekly sales' })}>Copy the name</ui.Button>
      </Case>
      <Case title="Tones" note="A success is told politely to a screen reader; a failure at once, as an alert.">
        <ui.Button
          onClick={() => toast({ tone: 'success', title: 'Sent', description: 'Weekly sales went to Sales.' })}
        >
          Success
        </ui.Button>
        <ui.Button
          variant="danger"
          onClick={() =>
            toast({ tone: 'danger', title: 'Could not send', description: 'The mail server did not answer.' })
          }
        >
          Danger
        </ui.Button>
      </Case>
      <Case title="A long description" note="It wraps; the toast grows to hold it.">
        <ui.Button
          onClick={() =>
            toast({
              tone: 'danger',
              title: 'Could not save Design reviews',
              description:
                'The server said the report was changed by Ada Lin while you were editing it. Open it again to see her changes, then make yours once more; nothing you typed has been sent.',
            })
          }
        >
          Raise it
        </ui.Button>
      </Case>
      <Case
        title="Several at once"
        note="Each style stacks them its own way; three show at once, and the fourth waits for one in front to go."
      >
        <ui.Button
          onClick={() => {
            toast({ title: 'Sent', description: 'Weekly sales' })
            toast({ title: 'Sent', description: 'Design reviews' })
            toast({ tone: 'danger', title: 'Could not send', description: 'Support tickets' })
            toast({ title: 'Sent', description: 'Open orders' })
          }}
        >
          Send four reports
        </ui.Button>
      </Case>
    </>
  )
}
