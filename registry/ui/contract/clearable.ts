/**
 * What the trigger of a clearable choice (a Select's, a Combobox's) takes so the keyboard can
 * empty it, by Backspace or Delete, as the contract has it; nothing while there is nothing to
 * clear.
 */
export function clearKeys(canClear: boolean, clear: () => void) {
  if (!canClear) return {}
  return {
    'aria-keyshortcuts': 'Backspace Delete',
    onKeyDown(event: React.KeyboardEvent) {
      if (event.key !== 'Backspace' && event.key !== 'Delete') return
      event.preventDefault()
      clear()
    },
  }
}
