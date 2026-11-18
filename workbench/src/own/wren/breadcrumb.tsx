import { Link } from '@tanstack/react-router'
import { House } from 'lucide-react'

import { Breadcrumb } from '../../../../registry/ui/wren/breadcrumb'
import { Case } from '../../demo'

export const title = 'Breadcrumb'

export default function BreadcrumbDemo() {
  return (
    <>
      <Case
        title="Two places"
        note="The page one is on last, in ink; a place above it is a link that darkens under the pointer."
      >
        <Breadcrumb items={[{ title: 'Writing assistant', href: '#/breadcrumb' }, { title: 'Usage & cost' }]} />
      </Case>
      <Case title="A longer trail" note="The trail wraps where it does not fit.">
        <Breadcrumb
          items={[
            { title: 'Home', href: '#/breadcrumb' },
            { title: 'Reports', href: '#/breadcrumb' },
            { title: 'Weekly sales', href: '#/breadcrumb' },
            { title: 'Week 38' },
          ]}
        />
      </Case>
      <Case title="Another separator, and a place that is no link">
        <Breadcrumb separator="/" items={[{ title: 'Docs' }, { title: 'Guides' }]} />
      </Case>
      <Case
        title="The router's links"
        note="Each place a link of the app's router, given as render; home an icon named for a screen reader."
      >
        <Breadcrumb
          items={[
            {
              title: <House aria-label="Home" className="size-3.5" />,
              render: <Link to="/$demo" params={{ demo: 'button' }} />,
            },
            { title: 'Button', render: <Link to="/$demo" params={{ demo: 'button' }} /> },
            { title: 'Sizes' },
          ]}
        />
      </Case>
    </>
  )
}
