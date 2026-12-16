import { useState } from 'react'

import type { ButtonSize } from '../../../../registry/ui/contract/button'
import { Button } from '../../../../registry/ui/laper2/button'
import { Checkbox } from '../../../../registry/ui/laper2/checkbox'
import { Case, Plus, Send } from '../../demo'

export const title = 'Button looks'

const SIZES: ReadonlyArray<ButtonSize> = ['sm', 'md', 'lg']

export default function ButtonLooksDemo() {
  const [loading, setLoading] = useState(false)
  return (
    <>
      <Case
        title="Dashed, and the icon after the words"
        note="Dashed, Laper's, for adding one more of what is listed above it; an icon after the words, as Laper's Next. Tick Loading: each is at work, the pixel loader in its icon's place or over its words, and keeps its box."
        layout="stack"
      >
        <Checkbox checked={loading} onCheckedChange={setLoading}>
          Loading
        </Checkbox>
        {SIZES.map((size) => (
          <div key={size} className="flex flex-wrap items-center gap-4">
            <Button variant="dashed" size={size} loading={loading}>
              Add a member
            </Button>
            <Button variant="dashed" size={size} loading={loading} icon={<Plus />}>
              Add a member
            </Button>
            <Button variant="primary" size={size} loading={loading} icon={<Send />} iconPosition="end">
              Next
            </Button>
          </div>
        ))}
      </Case>
      <Case title="Dashed, disabled" note="Dimmed, and still under the pointer; a press shakes it.">
        <Button variant="dashed" icon={<Plus />} disabled>
          Add a member
        </Button>
      </Case>
    </>
  )
}
