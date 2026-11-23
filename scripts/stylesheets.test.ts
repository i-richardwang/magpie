import postcss from 'postcss'
import { describe, expect, test } from 'vitest'

import { scopedTokens } from './stylesheets'

const root = ':root[data-style="wren"]'
const check = (css: string) => scopedTokens('wren', postcss.parse(css), new Set(['--color-brand']))

describe('styles installed side by side', () => {
  test.each([
    root,
    `${root}, ${root}[data-theme=dark]`,
    `:where(${root}, ${root}[data-theme=light])`,
    ':where(:root):is([data-style=wren])',
  ])('assigns tokens on every root branch in %s', (selector) => {
    expect(check(`${selector} { @media (forced-colors: active) { --color-brand: CanvasText } }`)).toContain(
      '--color-brand',
    )
  })

  test.each([
    `${root}, body`,
    `:is(${root}, body)`,
    `:not(${root})`,
    `body:has(${root})`,
    `${root} > body`,
    `${root}::before`,
    ':root[data-style="laper"]',
    '[data-example=":root[data-style=wren]"]',
    'html[data-style="wren"]',
    ':root [data-style=wren]',
    ':is(:root, body)[data-style=wren]',
  ])('rejects token declarations on %s', (selector) => {
    expect(() => check(`${selector} { --color-brand: hotpink }`)).toThrow(/root/)
  })

  test('checks nested base rules and ignores selector punctuation in CSS strings', () => {
    expect(() => check(`@layer base { ${root} { &, button { content: "};," } } }`)).not.toThrow()
    expect(() => check(`@layer base { ${root} { :not(&) { color: red } } }`)).toThrow(/root/)
    expect(() => check(`${root} { :not(&) { color: red } }`)).toThrow(/root/)
    expect(check(`[data-style=wren] { &:root { --color-brand: red } }`)).toContain('--color-brand')
  })

  test('applies base scoping in its named sublayers', () => {
    expect(() => check('@layer base.controls { body { color: red } }')).toThrow(/root/)
    expect(() => check('@layer base { @layer controls { body { color: red } } }')).toThrow(/root/)
    expect(() => check('@layer components { @layer base { .wren-field { color: red } } }')).not.toThrow()
    expect(() => check('@layer base { @keyframes wren-fade { from { opacity: 0 } } }')).not.toThrow()
  })

  test.each(['color: red', '--color-*: initial', '--radius-full: var(--radius-full)', '--color-brand: red'])(
    'rejects a global theme declaration of %s',
    (declaration) => {
      expect(() => check(`@theme inline reference { ${declaration} }`)).toThrow(/@theme/)
    },
  )
})
