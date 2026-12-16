import { Input } from '../../../../registry/ui/laper2/input'
import { PasswordInput } from '../../../../registry/ui/laper2/password-input'
import { Case } from '../../demo'

export const title = 'Input sizes'

const SIZES = ['sm', 'md', 'lg'] as const

export default function InputSizesDemo() {
  return (
    <>
      <Case
        title="Inputs in each size"
        note="Laper's three heights, 28px, 32px and 36px (laper2's own `size`); what is typed is 13px in each."
        layout="stack"
      >
        {SIZES.map((size) => (
          <Input key={size} aria-label={`Name, ${size}`} size={size} defaultValue={`Weekly numbers, ${size}`} />
        ))}
      </Case>
      <Case title="Empty in each size" layout="stack">
        {SIZES.map((size) => (
          <Input key={size} aria-label={`Name, ${size}, empty`} size={size} placeholder="Name the report" />
        ))}
      </Case>
      <Case title="Passwords in each size" note="The eye keeps 20px in each." layout="stack">
        {SIZES.map((size) => (
          <PasswordInput key={size} aria-label={`Password, ${size}`} size={size} defaultValue="orbit-lantern-meadow" />
        ))}
      </Case>
    </>
  )
}
