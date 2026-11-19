import { Avatar as BaseAvatar } from '@base-ui/react/avatar'
import { clsx } from 'clsx'

import type { AvatarProps as ContractProps } from '../contract/avatar'

/** The contract's Avatar, and what wren's draws in place of its pattern. */
export interface AvatarProps extends ContractProps {
  /** Drawn in the pattern's place, filling the square: their picture, the mark of their workspace. */
  children?: React.ReactNode | undefined
}

/**
 * The five colours a pattern is drawn in: charcoal, violet, cream, yellow and orange. They are
 * the same in both schemes, so someone looks the same whichever the viewer chose.
 */
const PALETTE = ['#383838', '#7858f9', '#f8f7bf', '#ffdd1f', '#f88c13']

/** The order the pattern's cells take their colours in: the top row, then column by column. */
const COLUMNS = [0, 2, 4, 6, 1, 3, 5, 7]

/** A whole number drawn from a name, the same for the same name every time. */
function seedOf(name: string) {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = ((hash << 5) - hash + name.charCodeAt(i)) | 0
  return Math.abs(hash)
}

/** The 8 by 8 cells of a name's pattern: where each stands and its colour. */
function cellsOf(name: string) {
  const seed = seedOf(name)
  return COLUMNS.flatMap((x, column) =>
    Array.from({ length: 8 }, (_, y) => {
      const order = y === 0 ? column : 8 + column * 7 + y - 1
      return { x, y, color: PALETTE[(seed % (order + 1)) % PALETTE.length] }
    }),
  )
}

/**
 * The contract's Avatar, drawn by styles/wren/components/avatar.css: a 28px rounded square
 * holding a pattern of coloured cells drawn from the name, so the same name always looks the
 * same, or what it is given in its place.
 */
export function Avatar({ name, className, children }: AvatarProps) {
  return (
    <BaseAvatar.Root aria-hidden="true" className={clsx('wren-avatar', className)}>
      {children ?? (
        <BaseAvatar.Fallback
          render={
            <svg aria-hidden="true" viewBox="0 0 8 8" shapeRendering="crispEdges">
              {cellsOf(name).map(({ x, y, color }) => (
                <rect key={`${x} ${y}`} x={x} y={y} width={1} height={1} fill={color} />
              ))}
            </svg>
          }
        />
      )}
    </BaseAvatar.Root>
  )
}
