import { useState } from 'react'

import { CloseIcon } from '../../../../registry/ui/laper/icons'
import {
  BarButton,
  MobileBar,
  MobileNav,
  MobileNavAccount,
  MobileNavAction,
  MobileNavClose,
  MobileNavFoot,
  MobileNavFootLink,
  MobileNavLink,
  MobileNavLinks,
} from '../../../../registry/ui/laper/mobile-nav'
import { Page } from '../../../../registry/ui/laper/page'
import { Case, Icon } from '../../demo'
import { Frame, GiftGlyph, PAGES, SettingsGlyph, useFramePath, Wordmark } from './parts/frame'

export const title = 'Mobile nav'

const MenuGlyph = () => <Icon className="size-6" d="M2 6h20M2 12h20M2 18h20" />

/** A phone's frame: the bar, the page under it, and the menu the bar's button opens. */
function Phone() {
  const [open, setOpen] = useState(false)
  const path = useFramePath()
  const page = PAGES.find((each) => each.to === path)
  const close = () => setOpen(false)
  return (
    <div className="relative mx-auto flex h-180 w-[390px] flex-col overflow-hidden rounded-md border border-line bg-page">
      <MobileBar>
        <Wordmark />
        <BarButton aria-label="Menu" aria-expanded={open} onClick={() => setOpen(true)}>
          <MenuGlyph />
        </BarButton>
      </MobileBar>
      <Page title={page?.label ?? 'Settings'}>
        <p className="text-caption text-ink-2">What the page holds.</p>
      </Page>
      <MobileNav aria-label="Menu" open={open} onOpenChange={setOpen}>
        <MobileBar>
          <Wordmark />
          <MobileNavClose aria-label="Close menu" render={<BarButton />}>
            <CloseIcon className="size-5" />
          </MobileNavClose>
        </MobileBar>
        <MobileNavLinks>
          {PAGES.map((each) => (
            <MobileNavLink key={each.to} to={each.to} icon={each.icon} onClick={close}>
              {each.label}
            </MobileNavLink>
          ))}
        </MobileNavLinks>
        <MobileNavFoot>
          <MobileNavAction icon={<GiftGlyph />}>Invite</MobileNavAction>
          <MobileNavFootLink to="/settings" icon={<SettingsGlyph />} onClick={close}>
            Settings
          </MobileNavFootLink>
          <MobileNavAccount name="Jordan Lee" avatar="J" detail="jordan@example.com" onSignOut={close} />
        </MobileNavFoot>
      </MobileNav>
    </div>
  )
}

export default function MobileNavDemo() {
  return (
    <Case
      title="A phone's bar, and its menu"
      note="Seen at a phone's width (390px): the bar over the page; its button opens the menu over the whole screen, the bar drawn again on top with the button turned to a close. Pages, then what the account's menu holds, closed by who is signed in."
      layout="wide"
    >
      <Frame initial="/overview" shell={Phone} />
    </Case>
  )
}
