import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'

import { PageForm, PageFormSkeleton } from './form'

afterEach(cleanup)

describe("a page form's footer", () => {
  test('offers Save only once the draft is ready', () => {
    const { rerender } = render(
      <PageForm form={{ ready: false, saving: false, error: null }} onSubmit={() => {}}>
        <p>a field</p>
      </PageForm>,
    )
    expect(screen.getByRole('button', { name: 'Save' }).getAttribute('aria-disabled')).toBe('true')
    rerender(
      <PageForm form={{ ready: true, saving: false, error: null }} onSubmit={() => {}}>
        <p>a field</p>
      </PageForm>,
    )
    expect(screen.getByRole('button', { name: 'Save' }).getAttribute('aria-disabled')).toBe('false')
  })

  test('says why the last save failed beside Save', () => {
    render(
      <PageForm form={{ ready: true, saving: false, error: 'The name is taken' }} onSubmit={() => {}}>
        <p>a field</p>
      </PageForm>,
    )
    expect(screen.getByRole('alert').textContent).toBe('The name is taken')
  })

  test('is not there while the values are first read', () => {
    const { container } = render(
      <PageFormSkeleton>
        <p>a field held</p>
      </PageFormSkeleton>,
    )
    expect(container.querySelector('button')).toBeNull()
    expect(container.textContent).toBe('a field held')
  })
})
