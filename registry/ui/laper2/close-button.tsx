import { Button as BaseButton } from '@base-ui/react/button'

import { useLabels } from '../contract/labels'
import { CrossGlyph } from './glyphs'

/**
 * The round key that closes what floats over the page, as Laper's CircleButton (VX) closes its
 * modals from their corner, drawn by styles/laper2/components/close-button.css: a raised plaque
 * 36px across, 40px on a wide screen, its cross in the ink. Under the pointer it lifts, under a
 * press it sinks a pixel; disabled, it fades to half. It names itself as Laper's does, in the
 * browser's own tip (`title`), so it raises no card over the modal and Escape closes the modal
 * at once. Render it through the closing part: `<Dialog.Close render={<CloseButton />} />`.
 */
export function CloseButton(props: Omit<React.ComponentProps<'button'>, 'children' | 'className' | 'style'>) {
  const labels = useLabels()
  const { 'aria-label': label = labels.close, title = label, ...rest } = props
  return (
    <BaseButton {...rest} aria-label={label} title={title} className="laper2-close-button">
      <CrossGlyph />
    </BaseButton>
  )
}
