import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, test, vi } from 'vitest'

import { composing, useCommittedText } from './typing'

/** A field whose text its owner holds, through `useCommittedText`, reporting what it is told to `onValueChange`. */
function Field({ onValueChange }: { onValueChange: (value: string) => void }) {
  const [value, setValue] = useState('')
  const text = useCommittedText(value, (next) => {
    setValue(next)
    onValueChange(next)
  })
  return <input aria-label="Name" {...text} />
}

describe('composing', () => {
  test('is true for a key pressed while a word is composed', () => {
    expect(composing(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true }))).toBe(true)
  })

  test("is true for the key Safari sends after the composition it ends, reported as an input method's", () => {
    expect(composing(new KeyboardEvent('keydown', { key: 'Enter', keyCode: 229 }))).toBe(true)
  })

  test('is false for a key pressed outside a composition', () => {
    expect(composing(new KeyboardEvent('keydown', { key: 'Enter' }))).toBe(false)
  })
})

describe('useCommittedText', () => {
  test('tells its owner each change made outside a composition', () => {
    const onValueChange = vi.fn()
    render(<Field onValueChange={onValueChange} />)
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'ana' } })
    expect(onValueChange).toHaveBeenCalledWith('ana')
  })

  test('shows a word as it is composed, and tells its owner only once it is committed', () => {
    const onValueChange = vi.fn()
    render(<Field onValueChange={onValueChange} />)
    const field = screen.getByRole<HTMLInputElement>('textbox')
    fireEvent.compositionStart(field)
    fireEvent.change(field, { target: { value: 'zh' } })
    fireEvent.change(field, { target: { value: 'zhang' } })
    expect(field.value).toBe('zhang')
    expect(onValueChange).not.toHaveBeenCalled()
    fireEvent.change(field, { target: { value: '张' } })
    fireEvent.compositionEnd(field)
    expect(onValueChange.mock.calls).toEqual([['张']])
    expect(field.value).toBe('张')
  })
})
