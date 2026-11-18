import {
  createHashHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Link,
  Outlet,
  RouterProvider,
  redirect,
} from '@tanstack/react-router'
import { createContext, StrictMode, use, useState } from 'react'
import { createRoot } from 'react-dom/client'

import { CHINESE } from '../../registry/ui/contract/labels-zh'
import type { Style } from '../../styles'
import { STYLES } from '../../styles'
import type { Demo, OwnDemo } from './demo'
import { GROUPS } from './demo'
import './styles.css'

// The workbench: every component of the contract on a page of its own, drawn by the style the
// address names, `/<style>.html#/<component>`. Every address is this one document (the dev
// server answers a page it does not have with index.html), which holds every style's sheets,
// as an app that installed them all does (styles.css), and takes each style's components from
// STYLES. Choosing another style switches as such an app would, while it runs: the root's
// `data-style` and the components it draws with. Its own chrome is styled with the contract's
// role tokens alone, as an app's pages are, so it is drawn by any style too. What a style
// alone draws has a page of its own too (`own/<style>/`), listed while that style draws.

/** Every file in `demos/`, by its name, which is its address. */
const DEMOS = Object.entries(import.meta.glob<Demo>('./demos/*.tsx', { eager: true }))
  .map(([path, demo]) => ({ id: path.slice('./demos/'.length, -'.tsx'.length), ...demo }))
  .sort((a, b) => a.title.localeCompare(b.title))

/** Every file in `own/<style>/`: what that style alone draws, by its style and its address. */
const OWN = Object.entries(import.meta.glob<OwnDemo>('./own/*/*.tsx', { eager: true }))
  .map(([path, demo]) => {
    const [style = '', file = ''] = path.slice('./own/'.length).split('/')
    return { style, id: file.slice(0, -'.tsx'.length), ...demo }
  })
  .sort((a, b) => a.title.localeCompare(b.title))

for (const own of OWN) {
  if (DEMOS.some((demo) => demo.id === own.id))
    throw new Error(`own/${own.style}/${own.id} takes a contract page's address.`)
}

const THEMES = ['system', 'light', 'dark'] as const
const LANGUAGES = ['en', 'zh'] as const
type Theme = (typeof THEMES)[number]

const THEME_KEY = 'workbench-theme'
const LANGUAGE_KEY = 'workbench-language'
const STYLE_KEY = 'workbench-style'

/** What was chosen last time, if it is still one of the choices, or the first. */
const kept = <Choice extends string>(key: string, choices: readonly [Choice, ...Choice[]]): Choice =>
  choices.find((choice) => choice === localStorage.getItem(key)) ?? choices[0]

/** The scheme the root is held to (docs/contract.md): the system's unless one is chosen. */
function applyTheme(theme: Theme) {
  if (theme === 'system') delete document.documentElement.dataset.theme
  else document.documentElement.dataset.theme = theme
}

type StyleName = keyof typeof STYLES
const STYLE_NAMES = Object.keys(STYLES) as [StyleName, ...StyleName[]]

/** The style the root names (docs/contract.md), kept for the next visit and named in the tab. */
function applyStyle(style: StyleName) {
  document.documentElement.dataset.style = style
  localStorage.setItem(STYLE_KEY, style)
  document.title = `Magpie workbench: ${style}`
}

/** The style drawing the workbench: its name, its components, and how another is chosen. */
const DRAWN_BY = createContext<{ name: StyleName; ui: Style; choose: (style: StyleName) => void } | null>(null)

function useStyle() {
  const style = use(DRAWN_BY)
  if (!style) throw new Error('The workbench is drawn inside DRAWN_BY.')
  return style
}

const CHOICE =
  'rounded-md border border-transparent px-2 py-1 text-ink-2 hover:text-ink aria-[current=page]:border-line aria-[current=page]:bg-page aria-[current=page]:text-ink'

function Shell() {
  const { name, ui, choose } = useStyle()
  const [theme, setTheme] = useState(() => kept(THEME_KEY, THEMES))
  const [language, setLanguage] = useState(() => kept(LANGUAGE_KEY, LANGUAGES))
  const shown = page.useParams({ shouldThrow: false })?.demo
  return (
    <ui.UiProvider labels={language === 'zh' ? CHINESE : undefined}>
      <div className="grid min-h-screen grid-cols-[14rem_1fr] bg-canvas font-sans text-body text-ink">
        <nav aria-label="Components" className="sticky top-0 h-screen overflow-y-auto border-r border-line p-4">
          <p className="px-2 pb-3 text-caption font-medium">Magpie workbench</p>
          {GROUPS.map((group) => (
            <div key={group} className="pb-3">
              <p className="px-2 py-1 text-caption text-ink-2">{group}</p>
              {DEMOS.filter((demo) => demo.group === group).map((demo) => (
                <Link key={demo.id} to="/$demo" params={{ demo: demo.id }} className={`block ${CHOICE}`}>
                  {demo.title}
                </Link>
              ))}
            </div>
          ))}
          {OWN.some((own) => own.style === name) && (
            <div className="pb-3">
              <p className="px-2 py-1 text-caption text-ink-2">Of {name} alone</p>
              {OWN.filter((own) => own.style === name).map((own) => (
                <Link key={own.id} to="/$demo" params={{ demo: own.id }} className={`block ${CHOICE}`}>
                  {own.title}
                </Link>
              ))}
            </div>
          )}
        </nav>
        <div className="min-w-0">
          <header className="flex flex-wrap items-center gap-4 border-b border-line px-8 py-3">
            <nav aria-label="Style" className="flex gap-1">
              {STYLE_NAMES.map((style) => (
                <a
                  key={style}
                  href={`/${style}.html#/${shown ?? ''}`}
                  aria-current={style === name ? 'page' : undefined}
                  onClick={(event) => {
                    // A plain press switches in place; one asking for a new tab or window gets it.
                    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return
                    event.preventDefault()
                    choose(style)
                  }}
                  className={CHOICE}
                >
                  {style}
                </a>
              ))}
            </nav>
            <ui.Segmented
              aria-label="Colour scheme"
              value={theme}
              onValueChange={(chosen) => {
                localStorage.setItem(THEME_KEY, chosen)
                applyTheme(chosen)
                setTheme(chosen)
              }}
              options={[
                { value: 'system', label: 'System' },
                { value: 'light', label: 'Light' },
                { value: 'dark', label: 'Dark' },
              ]}
            />
            <ui.Segmented
              aria-label="The components' own words"
              value={language}
              onValueChange={(chosen) => {
                localStorage.setItem(LANGUAGE_KEY, chosen)
                setLanguage(chosen)
              }}
              options={[
                { value: 'en', label: 'English' },
                { value: 'zh', label: '中文' },
              ]}
            />
          </header>
          <Outlet />
        </div>
      </div>
    </ui.UiProvider>
  )
}

function Page() {
  const { name, ui } = useStyle()
  const { demo: id } = page.useParams()
  const demo = DEMOS.find((each) => each.id === id)
  if (demo) {
    return (
      <main className="grid grid-cols-[minmax(0,1fr)] gap-8 p-8">
        <h1 className="text-title">{demo.title}</h1>
        <demo.default ui={ui} />
      </main>
    )
  }
  const owns = OWN.filter((each) => each.id === id)
  const own = owns.find((each) => each.style === name)
  if (own) {
    return (
      <main className="grid grid-cols-[minmax(0,1fr)] gap-8 p-8">
        <h1 className="text-title">{own.title}</h1>
        <own.default />
      </main>
    )
  }
  const others = owns.map((each) => each.style).join(', ')
  return (
    <p className="p-8 text-ink-2">
      {others ? `${owns[0]?.title} is drawn by ${others} alone.` : 'No component is shown at this address.'}
    </p>
  )
}

const root = createRootRoute({ component: Shell })
const first = createRoute({
  getParentRoute: () => root,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: '/$demo', params: { demo: DEMOS[0]?.id ?? '' } })
  },
})
const page = createRoute({ getParentRoute: () => root, path: '$demo', component: Page })
const router = createRouter({ routeTree: root.addChildren([first, page]), history: createHashHistory() })

/** The style the address names, `/<style>.html`. */
const named = STYLE_NAMES.find((style) => location.pathname === `/${style}.html`)

function Workbench({ initial }: { initial: StyleName }) {
  const [name, setName] = useState(initial)
  const choose = (style: StyleName) => {
    applyStyle(style)
    history.replaceState(history.state, '', `/${style}.html${location.hash}`)
    setName(style)
  }
  return (
    <DRAWN_BY value={{ name, ui: STYLES[name], choose }}>
      <RouterProvider router={router} />
    </DRAWN_BY>
  )
}

if (named) {
  applyStyle(named)
  applyTheme(kept(THEME_KEY, THEMES))
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Workbench initial={named} />
    </StrictMode>,
  )
} else {
  // An address that names no style opens the one last looked at, or the first, on the same component.
  location.replace(`/${kept(STYLE_KEY, STYLE_NAMES)}.html${location.hash}`)
}
