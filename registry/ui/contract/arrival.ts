// An item of a list that rises into its place as it arrives does so once. Put in another order,
// the items there already are taken out of the page and put back by React, and the browser runs
// an animation again on what is put back; so an item is marked once it has arrived
// (`data-arrived`), and its style animates only one that is not.

/** What an item that arrives is given: the mark that it has, as its own animation ends. */
export const ARRIVES = {
  onAnimationEnd(event: React.AnimationEvent<HTMLElement>) {
    // Not as an animation of what it holds, or of a pseudo-element of its own, ends.
    if (event.target !== event.currentTarget || event.pseudoElement) return
    event.currentTarget.toggleAttribute('data-arrived', true)
  },
}
