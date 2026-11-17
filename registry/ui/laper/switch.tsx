import { Switch as BaseSwitch } from '@base-ui/react/switch'

import type { SwitchProps } from '../contract/switch'

/**
 * An on/off setting, as Laper's is: a squircle track, grey with a hairline edge, filled
 * brand green when on, its knob as tall as the track sliding across.
 */
export function Switch(props: SwitchProps) {
  return (
    <BaseSwitch.Root
      {...props}
      className="switch-corners relative inline-flex h-4.5 w-9 shrink-0 cursor-pointer bg-selected ring ring-line transition-colors duration-(--duration-fast) ease-out data-checked:bg-brand data-checked:ring-brand-edge data-disabled:cursor-not-allowed data-disabled:opacity-50"
    >
      <BaseSwitch.Thumb className="switch-corners absolute inset-y-0 left-0 w-4.5 bg-knob shadow-knob transition-[left,background-color] duration-(--duration-fast) ease-out data-checked:left-4.5 data-checked:bg-knob-on" />
    </BaseSwitch.Root>
  )
}
