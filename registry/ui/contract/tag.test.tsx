import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'
import type { Tone } from './tone'

afterEach(cleanup)

const TONES: Tone[] = ['neutral', 'info', 'success', 'warning', 'danger']

describe.each(EACH_STYLE)('a Tag drawn by %s', (_, { Tag }) => {
  test.each(TONES)('in the %s tone, says its words and nothing else', (tone) => {
    const { container } = render(<Tag tone={tone}>Draft</Tag>)
    expect(container.textContent).toBe('Draft')
  })

  test('draws its icon only: the words are what is read', () => {
    render(<Tag icon={<svg role="img" aria-label="Pencil" />}>Draft</Tag>)
    expect(screen.queryByRole('img', { name: 'Pencil' })).toBeNull()
    expect(screen.getByText('Draft')).toBeTruthy()
  })

  test('passes on what a span takes', () => {
    render(
      <Tag title="Not yet published" id="draft-tag">
        Draft
      </Tag>,
    )
    const tag = screen.getByTitle('Not yet published')
    expect(tag.id).toBe('draft-tag')
    expect(tag.textContent).toBe('Draft')
  })
})
