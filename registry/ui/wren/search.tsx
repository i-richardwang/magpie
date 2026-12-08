import { Input as BaseInput } from '@base-ui/react/input'
import { clsx } from 'clsx'
import { Search } from 'lucide-react'
import { useRef } from 'react'

import { useShortcut } from '../contract/kbd'
import type { SearchInputProps as ContractSearchInputProps } from '../contract/search'
import { clearOnEscape } from '../contract/search'
import { useCommittedText } from '../contract/typing'
import { ClearButton, ClearButtonRoom } from './clear-button'
import { InputStack, inputShell } from './input'
import { Kbd } from './kbd'
import { Spinner } from './spinner'

// The field a list is searched with, drawn by styles/wren/components/search.css in wren's
// input shell (styles/wren/parts/input.css): the magnifying glass before what is typed, and at
// its end the keys that bring the focus to it, while it is empty and the focus is elsewhere, or
// a round button that empties it once something is typed. Its end is as wide as what can show
// there, the button's room held while it cannot, so what is typed keeps the rest and the field
// its width. Enter searches; there is no button to. A word composed through an input method
// reaches its caller once it is committed.

/** The contract's search field, and what wren's adds: a search on Enter, and keys that bring the focus to it. */
export type SearchInputProps = ContractSearchInputProps & {
  /** Called with what is typed on Enter, and with `''` once it is emptied by its button or by Escape. */
  onSearch?: ((value: string) => void) | undefined
  /**
   * Keys that, pressed anywhere on the page, put the focus in it (`['/']`), shown at its end
   * while it is empty and the focus is elsewhere. A page has one field with keys.
   */
  keys?: readonly string[] | undefined
}

export function SearchInput(props: SearchInputProps) {
  const { value, onValueChange, onSearch, searching = false, keys, className, ...rest } = props
  const input = useRef<HTMLInputElement>(null)
  const text = useCommittedText(value, onValueChange)
  useShortcut(keys, () => input.current?.focus())
  const clear = () => {
    onValueChange('')
    onSearch?.('')
  }
  return (
    <search className={clsx('wren-search', className)}>
      <form
        className="wren-search-form"
        onSubmit={(event) => {
          event.preventDefault()
          onSearch?.(value)
        }}
      >
        <div className={clsx(inputShell('md'), 'wren-search-field')}>
          <span className="wren-input-slot wren-search-glass">{searching ? <Spinner size="sm" /> : <Search />}</span>
          <InputStack placeholder={rest.placeholder}>
            <BaseInput
              {...rest}
              {...text}
              ref={input}
              type="search"
              onKeyDown={clearOnEscape(value, clear)}
              className="wren-input-control wren-search-control"
            />
          </InputStack>
          <span className="wren-input-slot wren-search-end">
            {value === '' && keys && (
              <span className="wren-search-keys">
                <Kbd keys={keys} compact />
              </span>
            )}
            {value === '' ? (
              <ClearButtonRoom className="wren-search-clear" />
            ) : (
              // The keyboard empties the field with Escape.
              <ClearButton disc onClear={clear} className="wren-search-clear" />
            )}
          </span>
        </div>
      </form>
    </search>
  )
}
