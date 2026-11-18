import { Toggle } from '@base-ui/react/toggle'

/**
 * A row of a chart's legend that picks its series out, Base UI's Toggle: lit under the pointer,
 * and while pressed. What it shows is its children's.
 */
export function LegendItem(props: {
  pressed: boolean
  onPressedChange: (pressed: boolean) => void
  children: React.ReactNode
}) {
  return (
    <Toggle
      pressed={props.pressed}
      onPressedChange={(pressed) => props.onPressedChange(pressed)}
      className="legend-item block w-full cursor-pointer rounded-lg text-left"
    >
      {props.children}
    </Toggle>
  )
}
