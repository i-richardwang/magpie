import type { Style } from '../registry/ui/contract/components'
import type { PanelBounds } from '../registry/ui/contract/resize-edge'
import { STYLES } from '../styles'

/** The styles as a test's cases: each one's name, then what it gives (styles/index.ts). */
export const EACH_STYLE = Object.entries(STYLES)

/** How wide a style lets its sidebar and a SplitPage's side panel be made. */
interface Resized {
  sidebar: PanelBounds
  side: PanelBounds
}

/**
 * The styles whose sidebar folds on Mod+[ and is resized by its edge, as a SplitPage's side
 * panel is, as a test's cases: each one's name, what it gives, and how wide it lets each panel
 * be made (docs/contract.md, as each style's own). laper, drawn as Laper was before its
 * redesign, does neither.
 */
export const EACH_RESIZING_STYLE: [keyof typeof STYLES, Style, Resized][] = [
  [
    'cromma',
    STYLES.cromma,
    { sidebar: { min: 220, max: 520, initial: 264 }, side: { min: 220, max: 520, initial: 264 } },
  ],
  [
    'laper2',
    STYLES.laper2,
    { sidebar: { min: 208, max: 324, initial: 224 }, side: { min: 240, max: 400, initial: 264 } },
  ],
  ['wren', STYLES.wren, { sidebar: { min: 240, max: 400, initial: 280 }, side: { min: 300, max: 600, initial: 360 } }],
]
