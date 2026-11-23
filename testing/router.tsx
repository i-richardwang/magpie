type RouterLinkProps = React.ComponentProps<'a'> & {
  href: string
  /** Told when the link is followed. */
  onFollow?: () => void
}

/**
 * A router's link, as an app hands one to a component: an `<a>` carrying what the router adds.
 * Pressed, it goes to its page itself, as a router does, rather than let the browser follow it.
 */
export function RouterLink({ href, onFollow, ...props }: RouterLinkProps) {
  return (
    <a
      {...props}
      href={href}
      data-router=""
      onClick={(event) => {
        props.onClick?.(event)
        event.preventDefault()
        onFollow?.()
      }}
    />
  )
}
