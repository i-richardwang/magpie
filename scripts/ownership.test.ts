import postcss from 'postcss'
import { describe, expect, it } from 'vitest'

import { ownershipBreaks } from './ownership'

const part = (name: string, css: string) => ({ name, part: true, css: postcss.parse(css) })
const component = (name: string, css: string) => ({ name, part: false, css: postcss.parse(css) })
const module = (name: string, code: string) => ({ name, code })
const base = postcss.parse(':where(.wren-reveal-host) { --wren-reveal-shown: 0 } .x { opacity: var(--wren-reveal-shown) }')

/** An entry importing the sheets as the rules ask, unless told otherwise. */
const entryOf = (parts: string[], components: string[]) =>
  postcss.parse(
    [
      "@import './tokens.css';",
      ...parts.map((name) => `@import './parts/${name}.css' layer(components.parts);`),
      ...components.map((name) => `@import './components/${name}.css' layer(components);`),
    ].join('\n'),
  )

describe('who draws what', () => {
  it('lets a component extend a part with classes of its own', () => {
    const sheets = [
      part('track', '.wren-track { display: flex } .wren-track-option { flex: none }'),
      component('tabs', '.wren-tabs-tab { flex-shrink: 0; &:hover { color: red } }'),
    ]
    const modules = [
      module('track', "export const OPTION = 'wren-track-option'"),
      module('tabs', "import { OPTION } from './track'\nexport const TAB = `${OPTION} wren-tabs-tab`"),
    ]
    expect(ownershipBreaks({ sheets, modules, base, entry: entryOf(['track'], ['tabs']) })).toEqual([])
  })

  it('finds a class two sheets draw, nested or not', () => {
    const sheets = [
      component('segmented', '.wren-segmented-option { min-width: 0 }'),
      component('toggle-group', '.wren-toggle { .wren-segmented > & {} & > .wren-segmented-option:hover { color: red } }'),
    ]
    const breaks = ownershipBreaks({ sheets, modules: [], base, entry: entryOf([], ['segmented', 'toggle-group']) })
    expect(breaks).toEqual(['.wren-segmented-option is segmented.css\'s, and toggle-group.css draws it too'])
  })

  it('reads what a selector holds or negates as context, not as what it draws', () => {
    const sheets = [
      component('accordion', '.wren-accordion:not(.wren-collapsible) .wren-accordion-content:has(.wren-tag) {}'),
      component('collapsible', '.wren-collapsible {}'),
      component('tag', '.wren-tag {}'),
    ]
    expect(
      ownershipBreaks({ sheets, modules: [], base, entry: entryOf([], ['accordion', 'collapsible', 'tag']) }),
    ).toEqual([])
  })

  it('finds a module that names another component’s classes, through what it imports', () => {
    const sheets = [component('segmented', '.wren-segmented-option {}'), component('tabs', '.wren-tabs-tab {}')]
    const modules = [
      module('segmented', "export const OPTION = 'wren-segmented-option'"),
      module('tabs', "import { OPTION } from './segmented'\nexport const TAB = [OPTION, 'wren-tabs-tab'].join(' ')"),
    ]
    expect(ownershipBreaks({ sheets, modules, base, entry: entryOf([], ['segmented', 'tabs']) })).toEqual([
      "tabs.tsx names segmented.css's .wren-segmented-option",
    ])
  })

  it('reads a name a template completes as every class it begins', () => {
    const sheets = [component('select', '.wren-select-md {} .wren-select-lg {}'), component('combobox', '')]
    const modules = [module('combobox', 'const size = (s: string) => `wren-select-${s}`')]
    expect(ownershipBreaks({ sheets, modules, base, entry: entryOf([], ['combobox', 'select']) })).toEqual([
      "combobox.tsx names select.css's .wren-select-",
    ])
  })

  it('lets a class put on another component place it and set what it reads, and nothing else', () => {
    const sheets = [
      component('tag', '.wren-tag { color: var(--wren-tag-ink) }'),
      component(
        'code-block',
        `.wren-code-block-language {
          position: absolute; inset-block-end: 8px; max-width: 50%; --wren-tag-ink: red; @apply wren-reveal;
          font-family: monospace; --wren-tag-ground: blue;
          & svg { width: 1em }
        }`,
      ),
    ]
    const modules = [
      module('tag', "export const Tag = () => <span className='wren-tag' />"),
      module('code-block', "import { Tag } from './tag'\nexport const C = () => <Tag className='wren-code-block-language' />"),
    ]
    expect(ownershipBreaks({ sheets, modules, base, entry: entryOf([], ['tag', 'code-block']) })).toEqual([
      '.wren-code-block-language, which code-block.tsx puts on Tag, sets font-family',
      '.wren-code-block-language, which code-block.tsx puts on Tag, sets --wren-tag-ground, which tag.css does not read',
      'code-block.css draws inside Tag, which code-block.tsx puts .wren-code-block-language on: .wren-code-block-language svg',
    ])
  })

  it('reads a class put on through a prop named for one, and through a constant', () => {
    const sheets = [
      component('select', '.wren-select {}'),
      component('pagination', '.wren-pagination-size { color: red }'),
    ]
    const modules = [
      module('select', 'export const Select = () => null'),
      module(
        'pagination',
        "import { Select } from './select'\nconst SIZE = 'wren-pagination-size'\nexport const P = () => <Select triggerClassName={SIZE} />",
      ),
    ]
    expect(ownershipBreaks({ sheets, modules, base, entry: entryOf([], ['select', 'pagination']) })).toEqual([
      '.wren-pagination-size, which pagination.tsx puts on Select, sets color',
    ])
  })

  it('lets a component extend what it puts on a part', () => {
    const sheets = [
      part('overlay', '.wren-overlay-edge {}'),
      component('drawer', '.wren-drawer { border-block-start: 1px solid; border-radius: 8px }'),
    ]
    const modules = [
      module('overlay', 'export const EdgePanel = () => null'),
      module('drawer', "import { EdgePanel } from './overlay'\nexport const D = () => <EdgePanel className='wren-drawer' />"),
    ]
    expect(ownershipBreaks({ sheets, modules, base, entry: entryOf(['overlay'], ['drawer']) })).toEqual([])
  })

  it('finds a part that renders a component', () => {
    const sheets = [part('overlay', '.wren-overlay-body {}'), component('scroll-area', '.wren-scroll-area {}')]
    const modules = [
      module('scroll-area', 'export const ScrollArea = () => null'),
      module('overlay', "import { ScrollArea } from './scroll-area'\nexport const Body = () => <ScrollArea />"),
    ]
    expect(ownershipBreaks({ sheets, modules, base, entry: entryOf(['overlay'], ['scroll-area']) })).toEqual([
      "overlay.tsx, a part's, renders scroll-area, a component",
    ])
  })

  it('holds the entry to the parts, then the components, each after what it renders and otherwise by name', () => {
    const sheets = [
      part('button', '.wren-button {}'),
      component('select', '.wren-select {}'),
      component('pagination', '.wren-pagination {}'),
      component('alert', '.wren-alert {}'),
    ]
    const modules = [
      module('select', 'export const Select = () => null'),
      module('pagination', "import { Select } from './select'\nexport const P = () => <Select />"),
    ]
    const entry = postcss.parse(
      [
        "@import './components/alert.css' layer(components);",
        "@import './parts/button.css' layer(components);",
        "@import './components/pagination.css' layer(components);",
        "@import './components/select.css' layer(components);",
      ].join('\n'),
    )
    expect(ownershipBreaks({ sheets, modules, base, entry })).toEqual([
      'index.css imports button outside layer(components.parts)',
      'index.css imports the components in this order: alert, select, pagination',
      'index.css imports every part before the components',
    ])
  })
})
