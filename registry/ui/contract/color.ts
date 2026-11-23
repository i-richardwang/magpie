// Colours as marks and as a choice, in every style. A Swatch is the colour something is drawn
// in, a small mark beside its name in a legend, a table or a readout; it is drawn only, as the
// name beside it is what is read. A ColorPicker chooses one of a palette's few colours, on Base
// UI's RadioGroup, each colour a Radio named by what it is called: to a keyboard and a screen
// reader it is a radio group named by `aria-label`, each colour a radio that says whether it
// is chosen, the arrow keys moving to the next colour and choosing it. A style lays the colours
// out where they are seen at once, or behind a button that names the colour chosen and opens
// them; there a press on a colour chooses it and puts them away again.

/** The sizes of a Swatch: beside a name or a figure (`sm`), beside a dialog's title (`md`). */
export type SwatchSize = 'sm' | 'md'

/** A small mark in the colour a series, a segment or a row is drawn in, hidden from assistive technology. */
export interface SwatchProps {
  /** The colour, any CSS colour: one of the app's own, or a role token through `var()`. */
  color: string
  /** `sm` unless given. */
  size?: SwatchSize | undefined
}

/** One of a palette's colours. */
export interface ColorOption<Value extends string = string> {
  /** What choosing it reports. */
  value: Value
  /** What it is called: its name to a screen reader, and where a style shows names, shown. */
  label: string
  /** The colour it is drawn in, any CSS colour. */
  color: string
}

export interface ColorPickerProps<Value extends string = string> {
  /** What the colour is of ("Colour", "Series colour"), said as the group's name. */
  'aria-label': string
  options: ReadonlyArray<ColorOption<Value>>
  /** The chosen colour's value: always one of the options'. */
  value: Value
  /** Another colour was chosen, by a press or an arrow key: its value. */
  onValueChange: (value: Value) => void
}

declare module './components' {
  interface Contract {
    ColorPicker: ColorPickerProps
    Swatch: SwatchProps
  }
  interface GenericComponents {
    ColorPicker: <Value extends string>(props: ColorPickerProps<Value>) => React.ReactNode
  }
}
