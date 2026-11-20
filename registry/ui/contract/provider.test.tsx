import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'
import { useExplain } from './explain'
import { useLabels } from './labels'
import { CHINESE } from './labels-zh'

/** What a primitive would say and explain, where it stands. */
function Words() {
  const labels = useLabels()
  const explain = useExplain()
  return (
    <p>
      {labels.close}: {explain(new Error('refused')) ?? 'unexplained'}
    </p>
  )
}

describe.each(EACH_STYLE)('a UiProvider drawn by %s', (_, { UiProvider }) => {
  test('leaves the primitives English, and failures unexplained, until the app says otherwise', () => {
    render(
      <UiProvider>
        <Words />
      </UiProvider>,
    )
    expect(screen.getByText('Close: unexplained')).toBeTruthy()
  })

  test('gives the primitives the words and the explanations the app set', () => {
    render(
      <UiProvider labels={CHINESE} explain={(error) => (error instanceof Error ? error.message : undefined)}>
        <Words />
      </UiProvider>,
    )
    expect(screen.getByText('关闭: refused')).toBeTruthy()
  })
})
