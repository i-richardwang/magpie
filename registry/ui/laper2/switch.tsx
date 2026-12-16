import { Switch as BaseSwitch } from '@base-ui/react/switch'
import { clsx } from 'clsx'

import type { SwitchProps as ContractProps } from '../contract/switch'

// An on/off setting, drawn by styles/laper2/components/switch.css as Laper's toggle: a sunken
// grey track that turns green when on, and a white thumb sliding to its end.

const SIZES = {
  /** 36 × 18, Laper's toggle at its usual size, as its settings rows hold it. */
  md: 'laper2-switch-md',
  /** 32 × 16, Laper's small toggle, beside a label or in a card's foot. */
  sm: 'laper2-switch-sm',
}

/** The contract's Switch, in Laper's two sizes. */
export type SwitchProps = ContractProps & {
  /** `md` unless given. */
  size?: keyof typeof SIZES | undefined
}

export function Switch(props: SwitchProps) {
  const { size = 'md', ...rest } = props
  return (
    <BaseSwitch.Root {...rest} className={clsx('laper2-switch', SIZES[size])}>
      <BaseSwitch.Thumb className="laper2-switch-thumb" />
    </BaseSwitch.Root>
  )
}
