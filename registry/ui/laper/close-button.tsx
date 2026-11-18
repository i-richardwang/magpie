import { Button as BaseButton } from '@base-ui/react/button'

import { useLabels } from '../contract/labels'
import { CloseIcon } from './icons'
import { Tooltip } from './tooltip'

/**
 * The round button that closes what floats over the page, as Laper's Wh: a dialog in its
 * corner (36px, 40px from xl), a toast at its end (`size="lg"`, 40px always, round its timer).
 * Its icon is the full ink; under the pointer it lies on the tray's grey (Wh's muted), its
 * colours changing at once, and it grows on a spring; disabled, it fades to half. Render it
 * through the closing part: `<Dialog.Close render={<CloseButton />} />`.
 */
export function CloseButton(
  props: Omit<React.ComponentProps<'button'>, 'children'> & { size?: 'md' | 'lg' | undefined },
) {
  const labels = useLabels()
  const { 'aria-label': label = labels.close, size = 'md', className = '', ...rest } = props
  return (
    <Tooltip content={label}>
      <BaseButton
        type="button"
        {...rest}
        aria-label={label}
        className={`press-spring flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-page text-ink not-data-disabled:hover:bg-tray data-disabled:cursor-not-allowed data-disabled:opacity-50 ${size === 'lg' ? 'size-10' : 'size-9 xl:size-10'} ${className}`}
      >
        <CloseIcon className="size-4 xl:size-4.5" />
      </BaseButton>
    </Tooltip>
  )
}
