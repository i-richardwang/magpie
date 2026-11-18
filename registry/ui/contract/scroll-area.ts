/**
 * Where content scrolls inside the page, down or across, under a scrollbar the style draws over
 * the content rather than beside it: a dialog's body, a list in a card, a panel under a header,
 * a table wider than its card.
 * Base UI's ScrollArea, whose viewport can be reached with the keyboard while there is more to
 * scroll to, so a reader with no pointer can scroll it with the arrow keys, and is out of the
 * order of focus while there is not.
 */
export interface ScrollAreaProps {
  children: React.ReactNode
  /**
   * Which way it scrolls: down (`y`, unless given), as a page or a list does, or across (`x`),
   * as a wide table or a long row of tags does.
   */
  axis?: 'y' | 'x' | undefined
  /**
   * Scrolling down, content cut off at the top or the foot fades out into it, as far as there
   * is more past that edge, so what is beyond is seen to be there: a list in a card of fixed
   * height. Scrolling across, nothing fades.
   */
  fade?: boolean | undefined
  /**
   * Where it sits and how much room it takes (a height, a maximum height, `flex-1`), within
   * which its content scrolls; never how it looks.
   */
  className?: string | undefined
}
