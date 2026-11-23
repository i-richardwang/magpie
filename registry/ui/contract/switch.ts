import type { Switch } from '@base-ui/react/switch'

/**
 * An on/off setting in every style: Base UI's switch, which a style only dresses, so what it
 * takes is what that takes (`checked` or `defaultChecked`, `onCheckedChange`, `disabled`, a
 * form's `name`), less what would redraw it.
 */
export type SwitchProps = Omit<Switch.Root.Props, 'className' | 'style' | 'render' | 'children' | 'nativeButton'>

declare module './components' {
  interface Contract {
    Switch: SwitchProps
  }
}
