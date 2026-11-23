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

import type { CommandGroup } from '../../registry/ui/contract/command'
import { useCommandShortcut } from '../../registry/ui/contract/command'
import type { Style } from '../../registry/ui/contract/components'
import { CHINESE } from '../../registry/ui/contract/labels-zh'
import { SIDEBAR_SCRIPT } from '../../registry/ui/contract/sidebar'
import { keep, kept } from '../../registry/ui/contract/stored'
import { COLOR_SCHEMES, setColorScheme, THEME_SCRIPT, useColorScheme } from '../../registry/ui/contract/theme'
import { STYLES } from '../../styles'
import type { Demo, OwnDemo } from './demo'
import { GROUPS, Icon } from './demo'
import { Wordmark } from './frame'
import './styles.css'

// The workbench: every component of the contract on a page of its own, drawn by the style the
// address names, `/<style>.html#/<component>`. Every address is this one document (the dev
// server answers a page it does not have with index.html), which holds every style's sheets,
// as an app that installed them all does (styles.css), and takes each style's components from
// STYLES. It is itself an app of the contract, drawn by the style it shows: its AppShell, a
// Sidebar of the groups, a search over every page, and each component's Page, whose sub-pages
// are the others of its group. Choosing another style switches in place, the page kept: the
// root's `data-style`, the components it draws with and the address's style. What a style
// alone draws has pages of its own too (`own/<style>/`), listed while that style draws.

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

const LANGUAGES = ['en', 'zh'] as const
type Language = (typeof LANGUAGES)[number]

const SCHEME_NAMES = { system: 'System', light: 'Light', dark: 'Dark' } as const

const LANGUAGE_KEY = 'workbench-language'
const STYLE_KEY = 'workbench-style'

/** What was chosen last time, if it is still one of the choices, or the first. */
const keptChoice = <Choice extends string>(key: string, choices: readonly [Choice, ...Choice[]]): Choice =>
  choices.find((choice) => choice === kept(key)) ?? choices[0]

type StyleName = keyof typeof STYLES
const STYLE_NAMES = Object.keys(STYLES) as [StyleName, ...StyleName[]]

/** The style the root names (docs/contract.md), kept for the next visit and named in the tab. */
function applyStyle(style: StyleName) {
  document.documentElement.dataset.style = style
  keep(STYLE_KEY, style)
  document.title = `Magpie workbench: ${style}`
}

/**
 * The workbench's choices: the style drawing it, with the pages that style lists, and the
 * language of the components' own words, each with how another is chosen.
 */
interface Choices {
  style: StyleName
  ui: Style
  pages: Listed[]
  chooseStyle: (style: StyleName) => void
  language: Language
  chooseLanguage: (language: Language) => void
}

const CHOICES = createContext<Choices | null>(null)

function useChoices() {
  const choices = use(CHOICES)
  if (!choices) throw new Error('The workbench is drawn inside CHOICES.')
  return choices
}

/** A group of pages: one of the contract's, or what the style drawing the workbench alone draws. */
type Group = (typeof GROUPS)[number] | 'own'

/** A page the workbench lists: one component, the group it is listed in, and what shows it. */
interface Listed {
  id: string
  title: string
  group: Group
  /** Draws the page with the style's components. */
  draw: (ui: Style) => React.ReactNode
}

/** The pages each style lists: the contract's, then what it alone draws. */
const LISTED = Object.fromEntries(
  STYLE_NAMES.map((style) => [
    style,
    [
      ...DEMOS.map(
        ({ id, title, group, default: Demo }): Listed => ({ id, title, group, draw: (ui) => <Demo ui={ui} /> }),
      ),
      ...OWN.filter((each) => each.style === style).map(
        ({ id, title, default: Own }): Listed => ({ id, title, group: 'own', draw: () => <Own /> }),
      ),
    ],
  ]),
) as Record<StyleName, Listed[]>

/** The groups that list any of `pages`, in order: the contract's, then the style's own. */
const groupsOf = (pages: Listed[]) =>
  ([...GROUPS, 'own'] as const).filter((group) => pages.some((each) => each.group === group))

/** What a group is called, in the sidebar and over its results in the search. */
const groupName = (group: Group, style: StyleName) => (group === 'own' ? `Of ${style} alone` : group)

/** What stands for each group in the sidebar. */
const GROUP_ICONS: Record<Group, React.ReactNode> = {
  Layout: <Icon d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z" />,
  Actions: <Icon d="M9 9l5 12 1.8-5.2L21 14zM7.2 2.2 8 5.1M5.1 8l-2.9-.8M14 4.1 12 6M6 12l-1.9 2" />,
  Forms: <Icon d="M3 5h18v6H3zM3 15h12M3 19h8" />,
  Choices: <Icon d="M4 4h16v16H4zM8 12l3 3 5-6" />,
  Data: <Icon d="M3 4h18v16H3zM3 10h18M3 15h18M9 4v16" />,
  Status: <Icon d="M3 12h4l3-8 4 16 3-8h4" />,
  Overlays: <Icon d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5" />,
  own: <Icon d="M12 3l2.6 5.6 5.4.9-4 4 1 5.5-5-2.7-5 2.7 1-5.5-4-4 5.4-.9z" />,
}

/** The router's link to a page. */
const linkTo = (page: Listed) => <Link to="/$demo" params={{ demo: page.id }} />

/** The pages whose names hold every word typed, in a group each, each a link to its page. */
function find(term: string, pages: Listed[], style: StyleName): CommandGroup[] {
  const words = term.toLowerCase().split(/\s+/).filter(Boolean)
  if (words.length === 0) return []
  return groupsOf(pages)
    .map((group) => ({
      key: group,
      label: groupName(group, style),
      items: pages
        .filter((each) => each.group === group && words.every((word) => each.title.toLowerCase().includes(word)))
        .map((each) => ({ key: each.id, title: each.title, render: linkTo(each) })),
    }))
    .filter((group) => group.items.length > 0)
}

/** The search over every page, opened from the sidebar's button (`open`) or by Cmd+K (Ctrl+K). */
function Search({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const { style, ui, pages } = useChoices()
  const [term, setTerm] = useState('')
  useCommandShortcut(() => onOpenChange(!open))
  return (
    <ui.CommandPalette
      aria-label="Find a component"
      open={open}
      onOpenChange={onOpenChange}
      onClosed={() => setTerm('')}
      term={term}
      onTermChange={setTerm}
      groups={find(term, pages, style)}
      searching={false}
      placeholder="Find a component"
      hint="Type a component's name"
      empty="No component is called that"
    />
  )
}

/**
 * The frame round every page: the sidebar lists the groups, each row going to its group's page
 * in view or else its first, so the router marks the group in view as current.
 */
function Shell() {
  const { style, ui, pages, language } = useChoices()
  const [searching, setSearching] = useState(false)
  const shownId = page.useParams({ shouldThrow: false })?.demo
  return (
    <ui.UiProvider labels={language === 'zh' ? CHINESE : undefined}>
      <ui.AppShell
        sidebar={
          <ui.Sidebar
            logo={<Wordmark name="Magpie" />}
            search={<ui.SidebarSearch label="Find a component" onClick={() => setSearching(true)} />}
          >
            {groupsOf(pages).map((group) => {
              const listed = pages.filter((each) => each.group === group)
              const target = listed.find((each) => each.id === shownId) ?? listed[0]!
              return (
                <ui.NavLink key={group} icon={GROUP_ICONS[group]} render={linkTo(target)}>
                  {groupName(group, style)}
                </ui.NavLink>
              )
            })}
          </ui.Sidebar>
        }
      >
        <Outlet />
      </ui.AppShell>
      <Search open={searching} onOpenChange={setSearching} />
    </ui.UiProvider>
  )
}

/** The switches at each page's head: the style, the colour scheme, the components' own language. */
function Settings() {
  const { style, ui, chooseStyle, language, chooseLanguage } = useChoices()
  const scheme = useColorScheme()
  return (
    <>
      <ui.Segmented
        aria-label="Style"
        value={style}
        onValueChange={chooseStyle}
        options={STYLE_NAMES.map((value) => ({ value, label: value }))}
      />
      <ui.Segmented
        aria-label="Colour scheme"
        value={scheme}
        onValueChange={setColorScheme}
        options={COLOR_SCHEMES.map((value) => ({ value, label: SCHEME_NAMES[value] }))}
      />
      <ui.Segmented
        aria-label="The components' own words"
        value={language}
        onValueChange={chooseLanguage}
        options={[
          { value: 'en', label: 'English' },
          { value: 'zh', label: '中文' },
        ]}
      />
    </>
  )
}

/** A component's page, the others of its group as its sub-pages. */
function Page() {
  const { ui, pages } = useChoices()
  const { demo: id } = page.useParams()
  const shown = pages.find((each) => each.id === id)
  if (!shown) {
    const drawers = OWN.filter((each) => each.id === id)
    return (
      <ui.Page title="Not shown here" actions={<Settings />}>
        <ui.Empty
          title={
            drawers[0]
              ? `${drawers[0].title} is drawn by ${drawers.map((each) => each.style).join(', ')} alone.`
              : 'No component is shown at this address.'
          }
        />
      </ui.Page>
    )
  }
  return (
    <ui.Page
      title={shown.title}
      actions={<Settings />}
      subpages={pages
        .filter((each) => each.group === shown.group)
        .map((each) => (
          <ui.PageLink key={each.id} render={linkTo(each)}>
            {each.title}
          </ui.PageLink>
        ))}
    >
      {shown.draw(ui)}
    </ui.Page>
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
  const [style, setStyle] = useState(initial)
  const [language, setLanguage] = useState(() => keptChoice(LANGUAGE_KEY, LANGUAGES))
  const chooseStyle = (chosen: StyleName) => {
    applyStyle(chosen)
    history.replaceState(history.state, '', `/${chosen}.html${location.hash}`)
    setStyle(chosen)
  }
  const chooseLanguage = (chosen: Language) => {
    keep(LANGUAGE_KEY, chosen)
    setLanguage(chosen)
  }
  return (
    <CHOICES value={{ style, ui: STYLES[style], pages: LISTED[style], chooseStyle, language, chooseLanguage }}>
      <RouterProvider router={router} />
    </CHOICES>
  )
}

if (named) {
  applyStyle(named)
  // The scheme and the sidebar as they were left, restored as an app's document head restores them.
  for (const script of [THEME_SCRIPT, SIDEBAR_SCRIPT])
    document.head.append(Object.assign(document.createElement('script'), { textContent: script }))
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Workbench initial={named} />
    </StrictMode>,
  )
} else {
  // An address that names no style opens the one last looked at, or the first, on the same component.
  location.replace(`/${keptChoice(STYLE_KEY, STYLE_NAMES)}.html${location.hash}`)
}
