import { Separator } from '../../../../registry/ui/laper/separator'
import { Case } from '../../demo'

export const title = 'Separator words'

export default function SeparatorWordsDemo() {
  return (
    <Case
      title="Where the words sit"
      note="A Separator's align, laper's own: the line from both edges, or from one edge alone."
      layout="stack"
    >
      <Separator>Centred</Separator>
      <Separator align="start">At the start</Separator>
      <Separator align="end" dashed>
        At the end
      </Separator>
    </Case>
  )
}
