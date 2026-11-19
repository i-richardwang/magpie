import { Avatar as BaseAvatar } from '@base-ui/react/avatar'
import { createContext, use } from 'react'

import type { AvatarProps } from '../contract/avatar'

// Someone, drawn as Laper draws a person: a round disc washed in three colours picked from
// their name, so each person keeps their own, with the first letters of the name in white over
// it.

/** Where a script writes a word as one character: Chinese, Japanese's kana, Korean. */
const ONE_CHARACTER_WORDS = /^[\u4e00-\u9fbf\u3040-\u309f\u30a0-\u30ff\uac00-\ud7af]/

/**
 * The letters a disc holds, as Laper's: the name's first two characters in capitals ("Ada Lin"
 * is "AD"), or its first alone in a script that writes a word as one ("林小梅" is "林").
 */
export function lettersOf(name: string) {
  const characters = Array.from(name.trim())
  const first = characters[0] ?? ''
  return ONE_CHARACTER_WORDS.test(first) ? first : characters.slice(0, 2).join('').toUpperCase()
}

/**
 * How big a disc is, as Laper's: 36px on the sidebar's account card (`md`, 40px once the
 * sidebar is folded to its icons), 40px in the account menu's header and the mobile menu's
 * account row (`lg`), 44px and ringed in the border in a leaderboard's entry (`xl`). The
 * letters are 40% of the disc, on a line of their own height: 14px, 16px on a disc of 40 and
 * 17px on one of 44.
 */
const AVATAR_SIZE = {
  md: 'size-9 text-title leading-none collapsed:size-10 collapsed:text-heading',
  lg: 'size-10 text-heading leading-none',
  xl: 'size-11 text-[17px] leading-none ring-1 ring-line',
}

/** The colours a disc is washed in, in Laper's order: its greens, teals, olives, golds and oranges, purples, roses, reds, blues and grey-greens. */
const AVATAR_COLORS = [
  '#1a4a35',
  '#0d3d2a',
  '#2d6b4f',
  '#3d8b68',
  '#00a78e',
  '#00897b',
  '#006b5a',
  '#004d40',
  '#2e7d32',
  '#388e3c',
  '#4b5320',
  '#6b8e23',
  '#ffd700',
  '#f4a300',
  '#e65100',
  '#bf6a00',
  '#5e35b1',
  '#4527a0',
  '#7b1fa2',
  '#6a1b9a',
  '#c2185b',
  '#ad1457',
  '#880e4f',
  '#d81b60',
  '#c62828',
  '#b71c1c',
  '#d32f2f',
  '#e53935',
  '#1565c0',
  '#0d47a1',
  '#1976d2',
  '#0277bd',
  '#3f51b5',
  '#2c3e35',
  '#3e524a',
  '#566e62',
  '#78948a',
] as const

/** A name as a number, by Laper's hash (djb2, as its arithmetic runs it), so a name always picks the same colours. */
function hashName(name: string) {
  let hash = 5381
  for (let i = 0; i < name.length; i++) hash = (hash << 5) + hash + name.charCodeAt(i)
  return Math.abs(hash)
}

/** How far apart two colours are: the sum of their channels' differences. */
function distance(a: string, b: string) {
  let sum = 0
  for (let at = 1; at < 7; at += 2)
    sum += Math.abs(Number.parseInt(a.slice(at, at + 2), 16) - Number.parseInt(b.slice(at, at + 2), 16))
  return sum
}

/**
 * The three colours a name picks, as Laper's: the one its hash lands on, the one farthest from
 * that, and the one farthest from both, so the three never blur into one.
 */
function avatarColors(name: string): [string, string, string] {
  const count = AVATAR_COLORS.length
  const at = hashName(name) % count
  const first = AVATAR_COLORS[at] ?? AVATAR_COLORS[0]
  let second = (at + 11) % count
  let farthest = 0
  AVATAR_COLORS.forEach((color, index) => {
    if (index === at) return
    const apart = distance(first, color)
    if (apart > farthest) {
      farthest = apart
      second = index
    }
  })
  const secondColor = AVATAR_COLORS[second] ?? first
  let third = (at + 21) % count
  let clearest = 0
  AVATAR_COLORS.forEach((color, index) => {
    if (index === at || index === second) return
    const apart = Math.min(distance(first, color), distance(secondColor, color))
    if (apart > clearest) {
      clearest = apart
      third = index
    }
  })
  return [first, secondColor, AVATAR_COLORS[third] ?? first]
}

/** The size a disc takes where it is given none, set by what it stands in: a PaneItem's leaderboard place is `xl`. */
export const AvatarPlace = createContext<keyof typeof AVATAR_SIZE>('md')

/**
 * A round disc holding the first letters of someone's name, washed in the three colours their name picks: each
 * a glow from its own point (top left, right of centre, the foot), over the first. The
 * letters are white and semibold, lifted off the wash by a soft shadow, as Laper's are.
 * Laper's own: its `size`, and what the app draws in the letters' place (`children`).
 */
export function Avatar(
  props: AvatarProps & { size?: keyof typeof AVATAR_SIZE | undefined; children?: React.ReactNode | undefined },
) {
  const place = use(AvatarPlace)
  const { name, size = place, children, className = '' } = props
  const [first, second, third] = avatarColors(name)
  const wash = [
    `radial-gradient(circle at 30% 30%, ${first} 0%, transparent 70%)`,
    `radial-gradient(circle at 70% 40%, ${second} 0%, transparent 70%)`,
    `radial-gradient(circle at 50% 80%, ${third} 0%, transparent 70%)`,
    first,
  ].join(', ')
  return (
    <BaseAvatar.Root
      aria-hidden="true"
      style={{ background: wash }}
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full avatar-initials font-semibold select-none ${AVATAR_SIZE[size]} ${className}`}
    >
      <BaseAvatar.Fallback>{children ?? lettersOf(name)}</BaseAvatar.Fallback>
    </BaseAvatar.Root>
  )
}
