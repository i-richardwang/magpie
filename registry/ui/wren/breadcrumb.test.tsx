import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'

import { Breadcrumb } from './breadcrumb'

afterEach(cleanup)

/** A router's link, as an app passes one: an <a> carrying what the router adds. */
const RouterLink = (props: React.ComponentProps<'a'>) => <a data-router="" {...props} />

describe('a wren Breadcrumb', () => {
  test('is a navigation landmark listing the places, the page one is on last and no link', () => {
    render(
      <Breadcrumb
        items={[{ title: 'Home', href: '/' }, { title: 'Reports', href: '/reports' }, { title: 'Week 38' }]}
      />,
    )
    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' })
    const places = nav.querySelectorAll('li')
    expect(places).toHaveLength(3)
    expect(screen.getByRole('link', { name: 'Reports' }).getAttribute('href')).toBe('/reports')
    expect(places[2]?.getAttribute('aria-current')).toBe('page')
    expect(places[2]?.querySelector('a')).toBeNull()
  })

  test('hides what stands between two places from a screen reader', () => {
    const { container } = render(<Breadcrumb separator="/" items={[{ title: 'Docs' }, { title: 'Guides' }]} />)
    const between = container.querySelector('[aria-hidden="true"]')
    expect(between?.textContent).toBe('/')
    expect(screen.queryByRole('link')).toBeNull()
  })

  test("draws the router's link in a place's stead where one is given", () => {
    render(<Breadcrumb items={[{ title: 'Home', render: <RouterLink href="/home" /> }, { title: 'Here' }]} />)
    expect(screen.getByRole('link', { name: 'Home' }).hasAttribute('data-router')).toBe(true)
  })
})
