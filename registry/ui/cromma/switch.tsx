import { Switch as BaseSwitch } from '@base-ui/react/switch'

import type { SwitchProps } from '../contract/switch'

// An on/off setting, drawn by styles/cromma/components/switch.css as CrommaCode's slide switch: a
// sunken track, grey, or pink where it is on, and a key sliding to its end.

export function Switch(props: SwitchProps) {
  return (
    <BaseSwitch.Root {...props} className="cromma-switch">
      <BaseSwitch.Thumb className="cromma-switch-thumb" />
    </BaseSwitch.Root>
  )
}
