import { createContext, use } from 'react'

// The few words the primitives say for themselves: what a control with no name in view is
// called (a close button, a step to the next page), and what is said where the caller has
// nothing to say (Cancel, Save, how many rows are shown). They are English unless the app
// gives its own through UiProvider's `labels`; labels-zh.ts holds them in Chinese. Whatever
// names the app's own things is passed to the primitive by its caller, never kept here.

export interface Labels {
  /** A button that closes what floats over the page. */
  close: string
  /** The landmark toasts are shown in, which F6 moves the keyboard's focus to. */
  notifications: string
  /** A button that empties a field or a choice. */
  clear: string
  /** The way out of a confirm that changes nothing. */
  cancel: string
  /** A form's one Save. */
  save: string
  /** A toast's title once a value has been copied, and when it could not be. */
  copied: string
  copyFailed: string
  /** What the button copying a value is called, given the value's name. */
  copy: (what: string) => string
  /** A confirm's title, given the action it asks about. */
  confirm: (action: string) => string
  /** How a control showing its choice is read out: what it sets, then the choice. */
  named: (what: string, choice: string) => string
  /** The field a search is typed into, given what it searches. */
  searchFor: (what: string) => string
  /** Beside the key that takes the option a search has highlighted, where a list shows its keys. */
  choose: string
  /** What a search tells assistive technology: that it is searching, and how many it found, of which how many are listed. */
  searching: string
  found: (found: number, listed: number) => string
  /** The steps down to the level a tree's options are browsed at. */
  path: string
  /** How the command palette's keys are used. */
  paletteKeys: string
  expandSidebar: string
  collapseSidebar: string
  signOut: string
  /** The row summing the others in a drawing's readout. */
  total: string
  /** What the row of steps between pages is called, and each step in it. */
  pagination: string
  firstPage: string
  previousPage: string
  nextPage: string
  lastPage: string
  /** The field the page's number is typed in. */
  pageNumber: string
  /** What the button to one page is called, given its number. */
  page: (page: number) => string
  /** What a step over several pages at once is called, back or on, given how many it skips. */
  previousPages: (pages: number) => string
  nextPages: (pages: number) => string
  /** Beside the choice of how many rows a page holds, and what that choice is called. */
  perPage: string
  pageSize: string
  /** One size in that choice, where nothing beside it says what the number counts. */
  pageSizeOption: (size: number) => string
  /** Which rows are shown out of how many. */
  rowsShown: (from: number, to: number, total: number) => string
  /** The word set before that count where a style leads with one ("Showing"); empty where the count says it alone, as Chinese's does. */
  showing: string
  /** What a card says in place of what it could not read, and the button that reads it again. */
  readFailed: string
  retry: string
  /** What a button's name gains while the work its press started is under way: "Save in progress". */
  inProgress: string
  /** What a number field is said to be: a text box a number is typed in, or stepped with the arrow keys. */
  numberField: string
  /** The steps beside a number field, up by one step and down by one. */
  increase: string
  decrease: string
  /** The button in a password field that shows what is typed while it is pressed. */
  showPassword: string
}

/** A count as English writes it, its thousands set apart (12,345). */
const count = new Intl.NumberFormat('en-US').format

export const ENGLISH: Labels = {
  close: 'Close',
  notifications: 'Notifications',
  clear: 'Clear',
  cancel: 'Cancel',
  save: 'Save',
  copied: 'Copied',
  copyFailed: 'Copy failed',
  copy: (what) => `Copy ${what}`,
  confirm: (action) => `${action}?`,
  named: (what, choice) => `${what}: ${choice}`,
  searchFor: (what) => `Search ${what}`,
  choose: 'Select',
  searching: 'Searching',
  found: (found, listed) =>
    listed < found
      ? `${count(found)} results, the first ${count(listed)} shown`
      : `${count(found)} ${found === 1 ? 'result' : 'results'}`,
  path: 'Path',
  paletteKeys: 'Arrow keys to choose, Enter to open, Cmd or Ctrl with Enter to open in a new tab',
  expandSidebar: 'Expand sidebar',
  collapseSidebar: 'Collapse sidebar',
  signOut: 'Sign out',
  total: 'Total',
  pagination: 'Pagination',
  firstPage: 'First page',
  previousPage: 'Previous page',
  nextPage: 'Next page',
  lastPage: 'Last page',
  pageNumber: 'Page',
  page: (page) => `Page ${count(page)}`,
  previousPages: (pages) => `Previous ${count(pages)} pages`,
  nextPages: (pages) => `Next ${count(pages)} pages`,
  perPage: 'Per page:',
  pageSize: 'Rows per page',
  pageSizeOption: (size) => `${count(size)} / page`,
  rowsShown: (from, to, total) => `${count(from)}-${count(to)} of ${count(total)}`,
  showing: 'Showing',
  readFailed: "Couldn't load",
  retry: 'Try again',
  inProgress: 'in progress',
  numberField: 'Number field',
  increase: 'Increase',
  decrease: 'Decrease',
  showPassword: 'Show password',
}

/** The words in use, set by UiProvider. */
export const LABELS = createContext(ENGLISH)

export const useLabels = () => use(LABELS)
