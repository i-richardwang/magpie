import { useState } from 'react'

import type { ButtonSize } from '../../../../registry/ui/contract/button'
import { Button } from '../../../../registry/ui/cromma/button'
import { Checkbox } from '../../../../registry/ui/cromma/checkbox'
import { Case, Send } from '../../demo'

export const title = 'Icon after the words'

const SIZES: ReadonlyArray<ButtonSize> = ['sm', 'md', 'lg']

export default function ButtonLooksDemo() {
  const [loading, setLoading] = useState(false)
  return (
    <Case
      title="In each size"
      note="As a key that leads on carries its arrow. Tick Loading: each is at work, the loader in its icon's place, and keeps its box."
      layout="stack"
    >
      <Checkbox checked={loading} onCheckedChange={setLoading}>
        Loading
      </Checkbox>
      {SIZES.map((size) => (
        <div key={size} className="flex flex-wrap items-center gap-4">
          <Button size={size} loading={loading} icon={<Send />} iconPosition="end">
            Next
          </Button>
          <Button variant="primary" size={size} loading={loading} icon={<Send />} iconPosition="end">
            Next
          </Button>
        </div>
      ))}
    </Case>
  )
}
