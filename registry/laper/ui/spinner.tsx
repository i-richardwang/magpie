/** Laper's loading arc (its ap): a quarter of a circle with round ends, turning every 0.8s in the current colour. */
export function Spinner({ size = 14 }: { size?: number }) {
  const stroke = Math.max(2, Math.round(size / 12))
  const r = (size - stroke) / 2
  const length = 2 * Math.PI * r
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="block shrink-0 animate-spin-arc"
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        strokeDasharray={`${length / 4} ${(3 * length) / 4}`}
        strokeLinecap="round"
      />
    </svg>
  )
}
