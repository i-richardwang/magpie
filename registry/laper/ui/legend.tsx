/**
 * A row of a chart's legend that picks its series out: lit under the pointer, and while
 * pressed. What it shows is its children's.
 */
export function LegendItem(props: {
  pressed: boolean
  onPressedChange: (pressed: boolean) => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={props.pressed}
      onClick={() => props.onPressedChange(!props.pressed)}
      className="legend-item block w-full cursor-pointer rounded-lg text-left"
    >
      {props.children}
    </button>
  )
}
