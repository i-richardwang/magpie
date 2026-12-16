/**
 * Views that take one place by turns, the one named by `shown` in view, drawn by styles/laper2/
 * components/alternates.css: the place is as tall as the tallest, so changing which is shown
 * moves nothing below it. Those not shown keep their room, out of sight and out of reach.
 */
export function Alternates<K extends string>(props: { shown: K; views: Record<K, React.ReactNode> }) {
  return (
    <div className="laper2-alternates">
      {(Object.entries(props.views) as [K, React.ReactNode][]).map(([name, view]) => (
        <div key={name} className="laper2-alternates-view" data-hidden={name === props.shown ? undefined : ''}>
          {view}
        </div>
      ))}
    </div>
  )
}
