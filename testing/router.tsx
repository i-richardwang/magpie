/** A router's link, as an app hands one to a component: an `<a>` carrying what the router adds. */
export function RouterLink(props: React.ComponentProps<'a'>) {
  return <a {...props} data-router="" />
}
