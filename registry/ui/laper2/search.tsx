import { Input as BaseInput } from '@base-ui/react/input'
import { clsx } from 'clsx'
import { Search } from 'lucide-react'

import type { SearchInputProps } from '../contract/search'
import { clearOnEscape } from '../contract/search'
import { useCommittedText } from '../contract/typing'
import { ClearButton } from './clear-button'
import { InputStack, inputShell } from './input'
import { Spinner } from './spinner'

// A page's search of what it lists, as Laper's asset library searches: its Input with the
// magnifying glass before what is typed, drawn by styles/laper2/components/search.css in the
// input's shell (styles/laper2/parts/input.css), and at its end the cross that empties it once
// something is typed, or a spinner in its place while the list follows. The end keeps its room
// while nothing stands there, so the field keeps its width as they come and go. A word composed
// through an input method reaches its caller once it is committed.

export function SearchInput(props: SearchInputProps) {
  const { value, onValueChange, searching = false, className, ...rest } = props
  const text = useCommittedText(value, onValueChange)
  const clear = () => onValueChange('')
  return (
    <div className={clsx(inputShell('md'), 'laper2-search', className)}>
      <span className="laper2-input-slot">
        <Search aria-hidden="true" />
      </span>
      <InputStack placeholder={rest.placeholder}>
        <BaseInput
          {...rest}
          {...text}
          type="search"
          enterKeyHint="search"
          onKeyDown={clearOnEscape(value, clear)}
          className="laper2-input-control laper2-search-control"
        />
      </InputStack>
      <span className="laper2-search-end">
        {searching ? (
          <Spinner size="sm" />
        ) : (
          // The keyboard empties the field with Escape.
          value !== '' && <ClearButton onClear={clear} />
        )}
      </span>
    </div>
  )
}
