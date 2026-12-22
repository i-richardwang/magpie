import { Children, createContext, use } from 'react'

import { ARRIVES } from '../contract/arrival'

/** Where an item stands in the list it arrives in, counted by the list itself. */
const PLACE = createContext(0)

/** A list's items, each told its place, so it rises a beat after the one before it (the rise utility). */
export function InTurn({ children }: { children: React.ReactNode }) {
  return Children.map(children, (child, place) => <PLACE value={place}>{child}</PLACE>)
}

/** What puts an item into its list's arrival, once, at its place: so many beats into it (the rise utility). */
export const useArrival = () => ({ ...ARRIVES, style: { '--stagger-i': use(PLACE) } as React.CSSProperties })
