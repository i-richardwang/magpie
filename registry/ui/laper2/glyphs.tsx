// The glyphs of Laper's own stroke set: drawn on a 24px grid, 2px strokes with round caps and
// joins, in the colour of the words round them. What holds one sets it in an element of its own,
// which its sheet sizes and colours it through. Each says nothing: what holds it is named.

/** A glyph of the set by its path: one a single component draws is written there. */
export function Glyph({ d }: { d: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  )
}

/** Laper's single tick (check-tick-single). */
export const TickGlyph = () => <Glyph d="m5.5 12.5 4.517 5.225.4-.701a28.6 28.6 0 0 1 8.7-9.42L20 7" />

/** Laper's cross (multiple-cross-cancel-default). */
export const CrossGlyph = () => <Glyph d="m6 18 6-6m0 0 6-6m-6 6L6 6m6 6 6 6" />

/** Laper's small chevron down (chevron-down), its select's. */
export const ChevronDownGlyph = () => (
  <Glyph d="M8 10.14a20.4 20.4 0 0 0 3.702 3.893c.175.141.42.141.596 0A20.4 20.4 0 0 0 16 10.14" />
)

/** Laper's large chevron down (chevron-big-down), its dropdown select's. */
export const ChevronBigDownGlyph = () => (
  <Glyph d="M6 9a30.6 30.6 0 0 0 5.49 5.817c.3.244.72.244 1.02 0A30.6 30.6 0 0 0 18 9" />
)

/** Laper's chevron left (chevron-left). */
export const ChevronLeftGlyph = () => (
  <Glyph d="M14.125 8.14a20.4 20.4 0 0 0-3.894 3.701.47.47 0 0 0 0 .596 20.4 20.4 0 0 0 3.894 3.702" />
)

/** Laper's chevron right (chevron-right). */
export const ChevronRightGlyph = () => (
  <Glyph d="M10 8.14a20.4 20.4 0 0 1 3.894 3.701.47.47 0 0 1 0 .596A20.4 20.4 0 0 1 10 16.139" />
)

/** Laper's large chevron right (chevron-big-right), at the end of a row that opens a menu. */
export const ChevronBigRightGlyph = () => (
  <Glyph d="M9 18a30.6 30.6 0 0 0 5.817-5.49.8.8 0 0 0 0-1.02A30.6 30.6 0 0 0 9 6" />
)

/** Laper's double chevron left (double-chevron-left). */
export const DoubleChevronLeftGlyph = () => (
  <Glyph d="M11 8a20.4 20.4 0 0 0-3.894 3.702.47.47 0 0 0 0 .596A20.4 20.4 0 0 0 11 16m6-8a20.4 20.4 0 0 0-3.894 3.702.47.47 0 0 0 0 .596A20.4 20.4 0 0 0 17 16" />
)

/** Laper's double chevron right (double-chevron-right). */
export const DoubleChevronRightGlyph = () => (
  <Glyph d="M13 8a20.4 20.4 0 0 1 3.894 3.702.47.47 0 0 1 0 .596A20.4 20.4 0 0 1 13 16M7 8a20.4 20.4 0 0 1 3.894 3.702.47.47 0 0 1 0 .596A20.4 20.4 0 0 1 7 16" />
)
