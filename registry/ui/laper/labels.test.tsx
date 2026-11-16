import { render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'

import { CHINESE } from '../contract/labels-zh'
import { Pagination } from './pagination'
import { UiProvider } from './provider'

const pagination = <Pagination page={2} pageSize={10} total={23} onPageChange={() => {}} onPageSizeChange={() => {}} />

test('the primitives speak English until the app gives its words', () => {
  render(pagination)
  expect(screen.getByRole('navigation', { name: 'Pagination' })).toBeTruthy()
  expect(screen.getByText('11-20 of 23')).toBeTruthy()
})

test('the words UiProvider is given are the ones said', () => {
  render(<UiProvider labels={CHINESE}>{pagination}</UiProvider>)
  expect(screen.getByRole('navigation', { name: '分页' })).toBeTruthy()
  expect(screen.getByRole('button', { name: '下一页' })).toBeTruthy()
  expect(screen.getByText('第 11-20 条，共 23 条')).toBeTruthy()
})

test('counts set their thousands apart', () => {
  render(
    <UiProvider labels={CHINESE}>
      <Pagination page={2} pageSize={10} total={12345} onPageChange={() => {}} onPageSizeChange={() => {}} />
    </UiProvider>,
  )
  expect(screen.getByText('第 11-20 条，共 12,345 条')).toBeTruthy()
})
