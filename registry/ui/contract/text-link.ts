import type { useRender } from '@base-ui/react/use-render'

/**
 * A link set in what is read, in every style: a name in a table's cell that opens its detail,
 * a line's way to more. It is an `<a>`, or the router's link in its place (`render`), so that
 * going from page to page stays the router's, checked against the app's routes; it keeps the
 * type it is set in, its size and its weight, and each style marks it as a link its own way.
 * What an `<a>` takes reaches it (`tabIndex`, where a row's own link already takes the Tab).
 * `className` places it in a layout (a width, cut short where it does not fit).
 */
export interface TextLinkProps extends Omit<useRender.ComponentProps<'a'>, 'style'> {}

declare module './components' {
  interface Contract {
    TextLink: TextLinkProps
  }
}
