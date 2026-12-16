import { Avatar as BaseAvatar } from '@base-ui/react/avatar'
import { clsx } from 'clsx'
import { useId, useLayoutEffect, useRef, useState } from 'react'

import type { AvatarProps } from '../contract/avatar'

// Someone, drawn by styles/laper2/components/avatar.css as Laper's Avatar is: a porthole, a
// superellipse a little taller than wide, its glass lit across at 145° in a thin rim, shaded
// along its top inside, and edged by a bevel lit at its top and darkened at its foot. In it
// stand the first letters of the name, in the grey ink on the muted grey, whatever the name.
// What is given in its place, a picture or a workspace's mark, stands behind the same glass, as
// Laper's picture avatars do.

/** Whether a character is Chinese, Japanese kana or Korean, one of which stands for a whole name. */
function isIdeograph(char: string) {
  const code = char.charCodeAt(0)
  return (code >= 0x4e00 && code <= 0x9fff) || (code >= 0x3040 && code <= 0x30ff) || (code >= 0xac00 && code <= 0xd7af)
}

/** What a name is written as in it, as Laper writes it: one such character, or its first two, in capitals. */
function lettersOf(name: string) {
  const written = name.trim()
  const first = written[0]
  if (first === undefined) return 'LA'
  return isIdeograph(first) ? first : written.slice(0, 2).toUpperCase()
}

// The drawing is made in a box 100 high and as wide as Laper's porthole is for that, and scaled to
// the avatar's size, its hairlines and bevel kept at Laper's widths in pixels whatever the size.
const HEIGHT = 100
const WIDTH = 92.02454
const BOX = { x: 0, y: 0, width: WIDTH, height: HEIGHT }
/** How far in the glass stands from the edge, how far its shade falls and how soft it is, as parts of the width. */
const RIM = 0.02 * WIDTH
const DROP = 0.045 * WIDTH
const BLUR = 0.12 * WIDTH
/** How strongly the glass's rim, shade and edge show. */
const GLASS = 0.275

type Box = typeof BOX

function inset(box: Box, by: number): Box {
  return { x: box.x + by, y: box.y + by, width: box.width - 2 * by, height: box.height - 2 * by }
}

/** Laper's superellipse filling a box: of exponent 4.5, through 128 points joined by curves. */
function superellipse({ x, y, width, height }: Box) {
  const n = 4.5
  const count = 128
  const a = width / 2
  const b = height / 2
  const points = Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * 2 * Math.PI
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const r = 1 / ((Math.abs(cos) / a) ** n + (Math.abs(sin) / b) ** n) ** (1 / n)
    return [x + a + r * cos, y + b + r * sin] as const
  })
  const at = (i: number) => points[(i + count) % count] ?? [0, 0]
  const round = (value: number) => +value.toFixed(2)
  let d = `M${round(at(0)[0])} ${round(at(0)[1])}`
  for (let i = 0; i < count; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    d += `C${round(p1[0] + (p2[0] - p0[0]) / 6)} ${round(p1[1] + (p2[1] - p0[1]) / 6)} `
    d += `${round(p2[0] - (p3[0] - p1[0]) / 6)} ${round(p2[1] - (p3[1] - p1[1]) / 6)} ${round(p2[0])} ${round(p2[1])}`
  }
  return `${d}Z`
}

const OUTLINE = superellipse(BOX)
const GLASS_OUTLINE = superellipse(inset(BOX, RIM))

/** Where the light falls across the box from, at 145°. */
const LIGHT = (() => {
  const angle = (145 * Math.PI) / 180
  const dx = Math.sin(angle)
  const dy = -Math.cos(angle)
  const half = (Math.abs(WIDTH * dx) + Math.abs(HEIGHT * dy)) / 2
  const [cx, cy] = [WIDTH / 2, HEIGHT / 2]
  return { x1: cx - dx * half, y1: cy - dy * half, x2: cx + dx * half, y2: cy + dy * half }
})()

/** A shape, and what clips to its inside and masks its outside, as Laper defines each. */
function Shape({ id, d }: { id: string; d: string }) {
  const around = inset(BOX, -HEIGHT)
  return (
    <>
      <path id={id} d={d} vectorEffect="non-scaling-stroke" />
      <clipPath id={`${id}-in`}>
        <use href={`#${id}`} />
      </clipPath>
      <mask id={`${id}-out`} maskUnits="userSpaceOnUse" {...around}>
        <rect {...around} fill="white" />
        <use href={`#${id}`} fill="black" />
      </mask>
    </>
  )
}

/** What a porthole names its shapes, light and shade by, where it is the only one. */
const NAMED = 'laper2-avatar'

/**
 * What a porthole names its shapes, light and shade by: one name, so a porthole drawn alone
 * draws alike every time. But `url(#…)` finds the first element of an id in the document, and
 * where that one is hidden (`display: none`), a porthole cut and shaded by it draws unshaped. So
 * one that finds another of its id where it stands takes ids of its own, after its place in the
 * tree, as each of Laper's has.
 */
function usePortholeId(porthole: React.RefObject<SVGSVGElement | null>) {
  const apart = `${NAMED}-${useId().replace(/[^\w-]/g, '')}`
  const [shared, setShared] = useState(false)
  useLayoutEffect(() => {
    const tree = porthole.current?.getRootNode()
    if (tree instanceof Document || tree instanceof ShadowRoot) {
      if (tree.querySelectorAll(`[id="${NAMED}"]`).length > 1) setShared(true)
    }
  }, [porthole])
  return shared ? apart : NAMED
}

/** The porthole drawn from a name: its letters on the muted grey, behind the glass and the bevel. */
function Porthole({ name }: { name: string }) {
  const porthole = useRef<SVGSVGElement>(null)
  const id = usePortholeId(porthole)
  const glass = `${id}-glass`
  const letters = lettersOf(name)
  const shade = inset(BOX, -2 * (BLUR + DROP))
  return (
    <svg ref={porthole} aria-hidden="true" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="laper2-avatar-porthole">
      <defs>
        <Shape id={id} d={OUTLINE} />
        <Shape id={glass} d={GLASS_OUTLINE} />
        <linearGradient id={`${id}-light`} gradientUnits="userSpaceOnUse" {...LIGHT}>
          <stop offset={0} stopOpacity={GLASS} className="laper2-avatar-lit" />
          <stop offset={0.48} stopOpacity={GLASS} className="laper2-avatar-shaded" />
          <stop offset={0.78} stopOpacity={GLASS} className="laper2-avatar-lit" />
          <stop offset={1} stopOpacity={GLASS} className="laper2-avatar-shaded" />
        </linearGradient>
        <linearGradient id={`${id}-bevel`} gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={0} y2={HEIGHT}>
          <stop offset={0} className="laper2-avatar-bevel-top" />
          <stop offset={0.5} stopOpacity={0} className="laper2-avatar-bevel-top" />
          <stop offset={0.5} stopOpacity={0} className="laper2-avatar-bevel-foot" />
          <stop offset={1} className="laper2-avatar-bevel-foot" />
        </linearGradient>
        <filter id={`${id}-soft`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={BLUR / 2} />
        </filter>
      </defs>
      <g clipPath={`url(#${id}-in)`}>
        <rect {...BOX} className="laper2-avatar-ground" />
        <text
          x={WIDTH / 2}
          y={HEIGHT / 2}
          textAnchor="middle"
          dominantBaseline="central"
          fontSize={(letters.length > 1 ? 0.35 : 0.42) * WIDTH}
          className="laper2-avatar-letters"
        >
          {letters}
        </text>
        <rect {...BOX} fill={`url(#${id}-light)`} mask={`url(#${glass}-out)`} />
        <g clipPath={`url(#${glass}-in)`}>
          <g filter={`url(#${id}-soft)`} transform={`translate(0 ${DROP})`}>
            <rect {...shade} mask={`url(#${glass}-out)`} fillOpacity={GLASS} className="laper2-avatar-shade" />
          </g>
        </g>
        <g clipPath={`url(#${glass}-in)`} fill="none">
          <use href={`#${glass}`} strokeWidth={1} strokeOpacity={GLASS} className="laper2-avatar-hairline" />
        </g>
        <use href={`#${id}`} fill="none" stroke={`url(#${id}-bevel)`} strokeWidth={3} />
        <use href={`#${id}`} fill="none" strokeWidth={1} className="laper2-avatar-hairline" />
      </g>
    </svg>
  )
}

/**
 * The contract's Avatar. Laper's own: its `size`, the porthole's height (20, 32 or 72px), which
 * is otherwise what holds it sets (`--laper2-avatar-size`), or the avatar size. What it is given
 * in place of the letters (`children`) stands under a glass of the same layers, drawn in boxes by
 * its sheet, so that the only drawing in it is the one it is given.
 */
export function Avatar(props: AvatarProps & { size?: 'sm' | 'md' | 'lg' | undefined }) {
  const { name, size, className, children } = props
  const sized = size && `laper2-avatar-${size}`
  if (children !== undefined) {
    return (
      <BaseAvatar.Root aria-hidden="true" className={clsx('laper2-avatar', 'laper2-avatar-frame', sized, className)}>
        {children}
        <span className="laper2-avatar-glass" />
      </BaseAvatar.Root>
    )
  }
  return (
    <BaseAvatar.Root aria-hidden="true" className={clsx('laper2-avatar', sized, className)}>
      <BaseAvatar.Fallback render={<Porthole name={name} />} />
    </BaseAvatar.Root>
  )
}
