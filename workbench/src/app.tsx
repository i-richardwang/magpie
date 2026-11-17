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
import type { Style } from '../../testing/styles'
import { STYLES } from '../../testing/styles'
import type { Demo } from './demo'
import { GROUPS } from './demo'

// The workbench: every component of the contract on a page of its own, drawn by the style
// this document loaded. Its own chrome is styled with the contract's role tokens alone, as an
// app's pages are, so it is drawn by either style too.

/** Every file in `demos/`, by its name, which is its address. */
const DEMOS = Object.entries(import.meta.glob<Demo>('./demos/*.tsx', { eager: true }))
  .map(([path, demo]) => ({ id: path.slice('./demos/'.length, -'.tsx'.length), ...demo }))
  .sort((a, b) => a.title.localeCompare(b.title))

const THEMES = ['system', 'light', 'dark'] as const
const LANGUAGES = ['en', 'zh'] as const
type Theme = (typeof THEMES)[number]

const THEME_KEY = 'workbench-theme'
const LANGUAGE_KEY = 'workbench-language'
const STYLE_KEY = 'workbench-style'

/** What was chosen last time, if it is still one of the choices. */
const kept = <Choice extends string>(key: string, choices: ReadonlyArray<Choice>): Choice =>
  choices.find((choice) => choice === localStorage.getItem(key)) ?? (choices[0] as Choice)

/** The scheme the root is held to (docs/contract.md): the system's unless one is chosen. */
function applyTheme(theme: Theme) {
  if (theme === 'system') delete document.documentElement.dataset.theme
  else document.documentElement.dataset.theme = theme
}

/** The style this document loaded: its name and its components. */
const DRAWN_BY = createContext<{ name: string; ui: Style } | null>(null)

function useStyle() {
  const style = use(DRAWN_BY)
  if (!style) throw new Error('The workbench is opened by open().')
  return style
}

const CHOICE =
  'rounded-md border border-transparent px-2 py-1 text-ink-2 hover:text-ink aria-[current=page]:border-line aria-[current=page]:bg-page aria-[current=page]:text-ink'

function Shell() {
  const { name, ui } = useStyle()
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
        </nav>
        <div className="min-w-0">
          <header className="flex flex-wrap items-center gap-4 border-b border-line px-8 py-3">
            <nav aria-label="Style" className="flex gap-1">
              {Object.keys(STYLES).map((style) => (
                // Another style is another document: two styles' sheets cannot share one.
                <a
                  key={style}
                  href={`${style}.html#/${shown ?? ''}`}
                  aria-current={style === name ? 'page' : undefined}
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
                const next = THEMES.find((each) => each === chosen) ?? 'system'
                localStorage.setItem(THEME_KEY, next)
                applyTheme(next)
                setTheme(next)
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
                const next = LANGUAGES.find((each) => each === chosen) ?? 'en'
                localStorage.setItem(LANGUAGE_KEY, next)
                setLanguage(next)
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
  const { ui } = useStyle()
  const { demo: id } = page.useParams()
  const demo = DEMOS.find((each) => each.id === id)
  if (!demo) return <p className="p-8 text-ink-2">No component is shown at this address.</p>
  return (
    <main className="grid grid-cols-[minmax(0,1fr)] gap-8 p-8">
      <h1 className="text-title">{demo.title}</h1>
      <demo.default ui={ui} />
    </main>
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

/** Opens the workbench in this document, drawn by `ui`, the style called `name`. */
export function open(name: string, ui: Style) {
  localStorage.setItem(STYLE_KEY, name)
  applyTheme(kept(THEME_KEY, THEMES))
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <DRAWN_BY value={{ name, ui }}>
        <RouterProvider router={router} />
      </DRAWN_BY>
    </StrictMode>,
  )
}
