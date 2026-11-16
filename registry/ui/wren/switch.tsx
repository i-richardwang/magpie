import { mergeProps } from '@base-ui/react/merge-props'
import { Switch as BaseSwitch } from '@base-ui/react/switch'
import { useRender } from '@base-ui/react/use-render'
import { clsx } from 'clsx'
import { animate, motionValue } from 'motion'
import { useEffect, useRef, useState } from 'react'

import type { SwitchProps as ContractProps } from '../contract/switch'
import { springTransition } from './transitions'

// An on/off setting, drawn by styles/wren/components/switch.css: a round track filled in the
// primary colour when on, and a thumb that stretches while pressed and springs to its place.
// Where the thumb is comes from two values, each from 0 to 1, how far it has travelled and how
// far it is stretched, written straight onto the element as `--wren-switch-on` and
// `--wren-switch-stretch`, so React never rewrites them mid-flight.

const SIZES = {
  md: 'wren-switch-md',
  sm: 'wren-switch-sm',
}

const THUMB_SPRING = { damping: 24, stiffness: 360 }

/** The contract's Switch, and wren's smaller one, for a row of settings. */
export type SwitchProps = ContractProps & {
  /** `md` unless given. */
  size?: keyof typeof SIZES
}

export function Switch(props: SwitchProps) {
  const { size = 'md', ...rest } = props
  const [pressed, setPressed] = useState(false)
  const press = () => setPressed(!rest.disabled && !rest.readOnly)
  const release = () => setPressed(false)
  return (
    <BaseSwitch.Root
      {...rest}
      nativeButton
      render={
        <button
          type="button"
          className={clsx('wren-switch', SIZES[size])}
          onPointerDown={press}
          onPointerUp={release}
          onPointerLeave={release}
          onPointerCancel={release}
          onBlur={release}
          onKeyDown={(event) => {
            if (event.key === ' ') press()
          }}
          onKeyUp={(event) => {
            if (event.key === ' ') release()
          }}
        />
      }
    >
      <BaseSwitch.Thumb render={(thumb, { checked }) => <Thumb {...thumb} checked={checked} pressed={pressed} />} />
    </BaseSwitch.Root>
  )
}

function Thumb(props: React.ComponentProps<'span'> & { checked: boolean; pressed: boolean }) {
  const { checked, pressed, ref, ...rest } = props
  const element = useRef<HTMLSpanElement>(null)
  const on = checked ? 1 : 0
  const stretch = pressed ? 1 : 0
  const [values] = useState(() => ({ on: motionValue(on), stretch: motionValue(stretch) }))
  /** Where the thumb is drawn first, before anything has moved it. */
  const [initial] = useState(
    () => ({ '--wren-switch-on': on, '--wren-switch-stretch': stretch }) as React.CSSProperties,
  )

  useEffect(() => {
    const stops = [
      values.on.on('change', (value) => element.current?.style.setProperty('--wren-switch-on', String(value))),
      values.stretch.on('change', (value) =>
        element.current?.style.setProperty('--wren-switch-stretch', String(value)),
      ),
    ]
    return () => {
      for (const stop of stops) stop()
    }
  }, [values])

  useEffect(() => {
    const transition = springTransition(THUMB_SPRING)
    const animations = [animate(values.on, on, transition), animate(values.stretch, stretch, transition)]
    return () => {
      for (const animation of animations) animation.stop()
    }
  }, [values, on, stretch])

  return useRender({
    defaultTagName: 'span',
    ref: ref ? [element, ref] : element,
    props: mergeProps<'span'>(rest, { className: 'wren-switch-thumb', style: initial }),
  })
}
