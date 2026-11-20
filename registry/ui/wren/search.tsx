import { clsx } from 'clsx'
import { Search } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { pressedKeys, useAppleKeyboard } from '../contract/kbd'
import type { SearchInputProps as ContractSearchInputProps } from '../contract/search'
import { ClearButton } from './clear-button'
import { Input } from './input'
import { Kbd } from './kbd'
import { Spinner } from './spinner'

// The field a list is searched with, drawn by styles/wren/components/search.css in wren's
// input shell: the magnifying glass before what is typed, a round button that empties it once
// something is typed, and the keys that bring the focus to it in its corner while it is empty
// and the focus is elsewhere. Enter searches; there is no button to.

/** The contract's search field, and what wren's adds: a search on Enter, and keys that bring the focus to it. */
export type SearchInputProps = ContractSearchInputProps & {
  /** Called with what is typed on Enter, and with `''` once it is emptied by its button or by Escape. */
  onSearch?: ((value: string) => void) | undefined
  /**
   * Keys that, pressed anywhere on the page, put the focus in it (`['mod', 'K']`), shown in its
   * corner while it is empty and the focus is elsewhere. A page has one field with keys.
   */
  keys?: readonly string[] | undefined
}

export function SearchInput(props: SearchInputProps) {
  const { value, onValueChange, onSearch, searching = false, keys, className, ...rest } = props
  const input = useRef<HTMLInputElement>(null)
  const [focused, setFocused] = useState(false)
  useShortcut(keys, input)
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
        <Input
          {...rest}
          ref={input}
          type="search"
          value={value}
          onValueChange={onValueChange}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onKeyDown={(event) => {
            if (event.key !== 'Escape' || value === '') return
            event.preventDefault()
            clear()
          }}
          prefix={<span className="wren-search-glyph">{searching ? <Spinner size="sm" /> : <Search />}</span>}
          // The keyboard empties the field with Escape.
          suffix={value !== '' && <ClearButton disc onClear={clear} className="wren-search-clear" />}
        />
      </form>
      {keys && value === '' && !focused && (
        <span className="wren-search-keys">
          <Kbd keys={keys} compact />
        </span>
      )}
    </search>
  )
}

/** Puts the focus in `input` on the shortcut `keys` pressed anywhere on the page, the browser's own use of them set aside. */
function useShortcut(keys: readonly string[] | undefined, input: React.RefObject<HTMLInputElement | null>) {
  const apple = useAppleKeyboard()
  // The keys as one value, so a new array of the same keys leaves the listener as it is.
  const shortcut = keys?.join('\n')
  useEffect(() => {
    if (!shortcut) return
    const onKey = (event: KeyboardEvent) => {
      if (!pressedKeys(event, shortcut.split('\n'), apple)) return
      event.preventDefault()
      input.current?.focus()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shortcut, apple, input])
}
