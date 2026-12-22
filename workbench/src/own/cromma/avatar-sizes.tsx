import { Avatar } from '../../../../registry/ui/cromma/avatar'
import { Case } from '../../demo'

export const title = 'Avatar sizes'

export default function AvatarSizesDemo() {
  return (
    <Case
      title="At the head of a profile"
      note="The tile a profile opens with (size, cromma's own), beside the one a line of text holds."
    >
      <Avatar size="lg" name="Ada Lin" />
      <Avatar name="Ada Lin" />
    </Case>
  )
}
