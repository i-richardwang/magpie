import { clsx } from 'clsx'

/**
 * Laper's empty spot, the drawing its EmptyState sets over every empty place, drawn by
 * styles/laper2/components/empty-drawing.css: three perforated steel letter trays stacked on
 * corner posts, all empty, the top one sliding out towards the reader as the pointer comes over
 * the Empty, and empty too. Laper's own paths, in its iso parts: paper fills, four shades for the
 * faces turned from the light, tops, hair lines and the halo under it all. Where it stands and
 * how big is its caller's (`className`).
 */
export function EmptyDrawing({ className }: { className?: string | undefined }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 320 240" className={clsx('laper2-empty-drawing', className)}>
      <path
        className="laper2-empty-drawing-halo"
        d="M80.7 158l.3-.9.6-.7.9-.7 58.3-37.3 1.2-.7 2.9-.8 1.6-.2 1.7 0 3.2.5 1.4.4 98.1 38.3 1.2.6 1 .7.7.8.4.8 0 4.1-.3.8-.6.8-.9.7-58.3 37.3-1.1.6-1.4.5-3.2.5-1.7 0-1.6-.1-1.6-.3-1.4-.5-98.1-38.3-1.2-.6-1-.7-.7-.7-.3-.9-.1-.8z"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M142.8 127.7l1.2-1.3 2.2-.9 2.7-.3 2.8.3 2.2.9 1.2 1.2.1 3-1.2 1.3-2.2.9-2.8.3-2.7-.3-2.2-.8-1.3-1.3z"
      />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="0"
        d="M151.8 131.2l2.2-.9 1.2-1.3 0 1.6-1.2 1.3-2.2.9z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M151.8 132.8l-2.8.3 0-1.6 2.8-.3z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M149 133.1l-2.7-.3 0-1.6 2.7.3z" />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="3"
        d="M142.8 130.7l0-3 0 1.4 1.3 1.3 2.2.8 0 1.6-2.2-.8z"
      />
      <path
        className="laper2-empty-drawing-top"
        d="M154 130.3l-2.2.9-2.8.3-2.7-.3-2.2-.8-1.3-1.3 0-1.4 1.2-1.3 2.2-.9 2.7-.3 2.8.3 2.2.9 1.2 1.2.1 1.4z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M155.2 129l-1.2 1.3-2.2.9-2.8.3-2.7-.3-2.2-.8-1.3-1.3 0-1.4"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="lo"
        d="M142.8 127.7l1.2-1.3 2.2-.9 2.7-.3 2.8.3 2.2.9 1.2 1.2.1 1.4m0 1.6l-1.2 1.3-2.2.9-2.8.3-2.7-.3-2.2-.8-1.3-1.3 0-1.4m0-1.6l0 1.6m12.4-.3l0 1.6"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M144.2 123.3l.9-.9 1.7-.7 2.1-.3 2.1.2 1.7.7 1 1 0 5.6-.9 1-1.7.6-2.1.3-2.1-.2-1.7-.7-.9-1-.1-1.1z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M151.1 126l1.7-.7.9-.9 0 4.5-.9 1-1.7.6z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M151.1 130.5l-2.1.3 0-4.5 2.1-.3z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M149 130.8l-2.1-.2 0-4.6 2.1.3z" />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="3"
        d="M144.3 128.9l-.1-1.1 0-4.5.1 1.1.9 1 1.7.6 0 4.6-1.7-.7z"
      />
      <path
        className="laper2-empty-drawing-top"
        d="M152.8 125.3l-1.7.7-2.1.3-2.1-.3-1.7-.6-.9-1-.1-1.1.9-.9 1.7-.7 2.1-.3 2.1.2 1.7.7 1 1 0 1.1z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M153.7 124.4l-.9.9-1.7.7-2.1.3-2.1-.3-1.7-.6-.9-1-.1-1.1"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="lo"
        d="M144.2 123.3l.9-.9 1.7-.7 2.1-.3 2.1.2 1.7.7 1 1 0 1.1m0 4.5l-.9 1-1.7.6-2.1.3-2.1-.2-1.7-.7-.9-1-.1-1.1m0-4.5l0 4.5m9.5-3.4l0 4.5"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M94.6 158.5l1.2-1.3 2.2-.8 2.7-.4 2.8.3 2.2.9 1.2 1.3.1 3-1.2 1.3-2.2.9-2.8.3-2.7-.3-2.2-.9-1.3-1.3z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M103.6 162l2.2-.9 1.2-1.2 0 1.6-1.2 1.3-2.2.9z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M103.6 163.7l-2.8.3 0-1.6 2.8-.4z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M100.8 164l-2.7-.3 0-1.6 2.7.3z" />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="3"
        d="M94.6 161.5l0-3 0 1.4 1.3 1.3 2.2.9 0 1.6-2.2-.9z"
      />
      <path
        className="laper2-empty-drawing-top"
        d="M105.8 161.1l-2.2.9-2.8.4-2.7-.3-2.2-.9-1.3-1.3 0-1.4 1.2-1.3 2.2-.8 2.7-.4 2.8.3 2.2.9 1.2 1.3.1 1.4z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M107 159.9l-1.2 1.2-2.2.9-2.8.4-2.7-.3-2.2-.9-1.3-1.3 0-1.4"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="lo"
        d="M94.6 158.5l1.2-1.3 2.2-.8 2.7-.4 2.8.3 2.2.9 1.2 1.3.1 1.4m0 1.6l-1.2 1.3-2.2.9-2.8.3-2.7-.3-2.2-.9-1.3-1.3 0-1.4m0-1.6l0 1.6m12.4-.2l0 1.6"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M96 154.2l1-1 1.6-.7 2.1-.2 2.1.2 1.7.7 1 .9 0 5.6-.9 1-1.7.7-2.1.2-2.1-.2-1.7-.7-.9-.9-.1-1.1z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M102.9 156.9l1.7-.7.9-1 0 4.5-.9 1-1.7.7z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M102.9 161.4l-2.1.2 0-4.5 2.1-.2z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M100.8 161.6l-2.1-.2 0-4.5 2.1.2z" />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="3"
        d="M96.1 159.8l-.1-1.1 0-4.5.1 1 .9 1 1.7.7 0 4.5-1.7-.7z"
      />
      <path
        className="laper2-empty-drawing-top"
        d="M104.6 156.2l-1.7.7-2.1.2-2.1-.2-1.7-.7-.9-1-.1-1 1-1 1.6-.7 2.1-.2 2.1.2 1.7.7 1 .9 0 1.1z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M105.5 155.2l-.9 1-1.7.7-2.1.2-2.1-.2-1.7-.7-.9-1-.1-1"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="lo"
        d="M96 154.2l1-1 1.6-.7 2.1-.2 2.1.2 1.7.7 1 .9 0 1.1m0 4.5l-.9 1-1.7.7-2.1.2-2.1-.2-1.7-.7-.9-.9-.1-1.1m0-4.5l0 4.5m9.5-3.5l0 4.5"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M227.9 161l1.2-1.3 2.2-.9 2.8-.3 2.7.3 2.3.8 1.2 1.3 0 3-1.2 1.3-2.2.9-2.7.3-2.8-.3-2.2-.9-1.2-1.2z"
      />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="0"
        d="M236.9 164.5l2.2-.9 1.2-1.3 0 1.6-1.2 1.3-2.2.9z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M236.9 166.1l-2.7.3 0-1.6 2.7-.3z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M234.2 166.4l-2.8-.3 0-1.6 2.8.3z" />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="3"
        d="M228 164l-.1-3 .1 1.4 1.2 1.2 2.2.9 0 1.6-2.2-.9z"
      />
      <path
        className="laper2-empty-drawing-top"
        d="M239.1 163.6l-2.2.9-2.7.3-2.8-.3-2.2-.9-1.2-1.2-.1-1.4 1.2-1.3 2.2-.9 2.8-.3 2.7.3 2.3.8 1.2 1.3 0 1.4z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M240.3 162.3l-1.2 1.3-2.2.9-2.7.3-2.8-.3-2.2-.9-1.2-1.2-.1-1.4"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="lo"
        d="M227.9 161l1.2-1.3 2.2-.9 2.8-.3 2.7.3 2.3.8 1.2 1.3 0 1.4m0 1.6l-1.2 1.3-2.2.9-2.7.3-2.8-.3-2.2-.9-1.2-1.2-.1-1.4m0-1.6l0 1.6m12.4-.3l0 1.6"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M229.4 156.6l.9-1 1.7-.7 2.1-.2 2.1.2 1.7.7.9 1 .1 1 0 4.5-.9 1-1.7.7-2.1.3-2.1-.3-1.7-.6-1-1z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M236.3 159.3l1.7-.7.9-1 0 4.5-.9 1-1.7.7z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M236.3 163.8l-2.1.3 0-4.6 2.1-.2z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M234.2 164.1l-2.1-.3 0-4.5 2.1.2z" />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="3"
        d="M229.4 162.2l0-5.6 0 1.1 1 .9 1.7.7 0 4.5-1.7-.6z"
      />
      <path
        className="laper2-empty-drawing-top"
        d="M238 158.6l-1.7.7-2.1.2-2.1-.2-1.7-.7-1-.9 0-1.1.9-1 1.7-.7 2.1-.2 2.1.2 1.7.7.9 1 .1 1z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M238.9 157.6l-.9 1-1.7.7-2.1.2-2.1-.2-1.7-.7-1-.9 0-1.1"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="lo"
        d="M229.4 156.6l.9-1 1.7-.7 2.1-.2 2.1.2 1.7.7.9 1 .1 1m0 4.5l-.9 1-1.7.7-2.1.3-2.1-.3-1.7-.6-1-1 0-1.1m0-4.5l0 4.5m9.5-3.5l0 4.5"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M179.8 191.8l1.2-1.3 2.1-.9 2.8-.3 2.7.3 2.3.9 1.2 1.2 0 3.1-1.2 1.2-2.1.9-2.8.4-2.7-.3-2.3-.9-1.2-1.3z"
      />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="0"
        d="M188.8 195.3l2.1-.9 1.2-1.3 0 1.7-1.2 1.2-2.1.9z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M188.8 196.9l-2.8.4 0-1.7 2.8-.3z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M186 197.3l-2.7-.3 0-1.7 2.7.3z" />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="3"
        d="M179.8 194.8l0-3 0 1.4 1.2 1.3 2.3.8 0 1.7-2.3-.9z"
      />
      <path
        className="laper2-empty-drawing-top"
        d="M190.9 194.4l-2.1.9-2.8.3-2.7-.3-2.3-.8-1.2-1.3 0-1.4 1.2-1.3 2.1-.9 2.8-.3 2.7.3 2.3.9 1.2 1.2 0 1.4z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M192.1 193.1l-1.2 1.3-2.1.9-2.8.3-2.7-.3-2.3-.8-1.2-1.3 0-1.4"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="lo"
        d="M179.8 191.8l1.2-1.3 2.1-.9 2.8-.3 2.7.3 2.3.9 1.2 1.2 0 1.4m0 1.7l-1.2 1.2-2.1.9-2.8.4-2.7-.3-2.3-.9-1.2-1.3 0-1.4m0-1.6l0 1.6m12.3-.3l0 1.7"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M181.2 187.4l.9-.9 1.7-.7 2.1-.3 2.1.3 1.7.6 1 1 0 5.6-.9 1-1.7.6-2.1.3-2.1-.2-1.7-.7-1-1z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M188.1 190.1l1.7-.7.9-.9 0 4.5-.9 1-1.7.6z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M188.1 194.6l-2.1.3 0-4.5 2.1-.3z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M186 194.9l-2.1-.2 0-4.6 2.1.3z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M181.2 193l0-5.6 0 1.1 1 1 1.7.6 0 4.6-1.7-.7z" />
      <path
        className="laper2-empty-drawing-top"
        d="M189.8 189.4l-1.7.7-2.1.3-2.1-.3-1.7-.6-1-1 0-1.1.9-.9 1.7-.7 2.1-.3 2.1.3 1.7.6 1 1 0 1.1z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M190.7 188.5l-.9.9-1.7.7-2.1.3-2.1-.3-1.7-.6-1-1 0-1.1"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="lo"
        d="M181.2 187.4l.9-.9 1.7-.7 2.1-.3 2.1.3 1.7.6 1 1 0 1.1m0 4.5l-.9 1-1.7.6-2.1.3-2.1-.2-1.7-.7-1-1 0-1m0-4.6l0 4.6m9.5-3.5l0 4.5"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M131.9 117.1l.5-.5 4.6-2.9.9-.4 1.2 0 1 .2 3.8 1.5.7.4.2.6 0 2-.5.5-4.6 2.9-.9.4-1.1 0-1.1-.2-3.8-1.5-.7-.4-.2-.6z"
      />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="0"
        d="M139.7 121.4l-.9.4 0-2 .9-.3 4.6-3 .5-.5 0 2-.5.5z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M138.8 121.8l-1.1 0 0-1.9 1.1-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M137.7 121.8l-1.1-.2 0-1.9 1.1.2z" />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="3"
        d="M132.1 119.7l-.2-.6 0-2 .2.6.7.5 3.8 1.5 0 1.9-3.8-1.5z"
      />
      <path
        className="laper2-empty-drawing-top"
        d="M143.9 115l.7.4.2.6-.5.5-4.6 3-.9.3-1.1.1-1.1-.2-3.8-1.5-.7-.5-.2-.6.5-.5 4.6-2.9.9-.4 1.2 0 1 .2z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M144.8 116l-.5.5-4.6 3-.9.3-1.1.1-1.1-.2-3.8-1.5-.7-.5-.2-.6"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M131.9 117.1l.5-.5 4.6-2.9.9-.4 1.2 0 1 .2 3.8 1.5.7.4.2.6m0 2l-.5.5-4.6 2.9-.9.4-1.1 0-1.1-.2-3.8-1.5-.7-.4-.2-.6m12.9-3.1l0 2m-12.9-.9l0 2"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M81.5 149.5l.4-.6 4.6-2.9.9-.4 1.2 0 1 .2 3.9 1.5.7.4.1.6 0 2-.5.5-4.5 2.9-1 .4-1.1 0-1.1-.2-3.8-1.5-.7-.4z"
      />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="0"
        d="M89.3 153.7l-1 .4 0-2 1-.3 4.5-2.9.5-.6 0 2-.5.5z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M88.3 154.1l-1.1 0 0-1.9 1.1-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M87.2 154.1l-1.1-.2 0-1.9 1.1.2z" />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="3"
        d="M81.6 152l-.1-2.5.1.5.7.5 3.8 1.5 0 1.9-3.8-1.5z"
      />
      <path
        className="laper2-empty-drawing-top"
        d="M93.5 147.3l.7.4.1.6-.5.6-4.5 2.9-1 .3-1.1.1-1.1-.2-3.8-1.5-.7-.5-.1-.5.4-.6 4.6-2.9.9-.4 1.2 0 1 .2z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M94.3 148.3l-.5.6-4.5 2.9-1 .3-1.1.1-1.1-.2-3.8-1.5-.7-.5-.1-.5"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M81.5 149.5l.4-.6 4.6-2.9.9-.4 1.2 0 1 .2 3.9 1.5.7.4.1.6m0 2l-.5.5-4.5 2.9-1 .4-1.1 0-1.1-.2-3.8-1.5-.7-.4-.1-.6m12.8-3.1l0 2m-12.8-.8l0 1.9"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M86.3 153.6l.1-.5.5-.6 58.3-37.3 2-.5 1.1 0 1.1.3 98.1 38.3.7.4.4.6 0 1.9-.1.6-.5.5-58.3 37.3-.9.4-1.1.2-2.2-.3-98.1-38.3-.7-.5-.4-.5z"
      />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="0"
        d="M248 157.3l-58.3 37.3-.9.4 0-1.9.9-.4 58.3-37.3.5-.5.1-.6-.1 2.5z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M188.8 195l-1.1.2 0-2 1.1-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M185.5 194.9l0-2 1.1.3 1.1 0 0 2z" />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="3"
        d="M185.5 194.9l-98.1-38.3-.7-.5-.4-.5 0-2 .4.6.7.4 98.1 38.3z"
      />
      <path
        className="laper2-empty-drawing-top"
        d="M247.5 153.3l.7.4.4.6-.1.6-.5.5-58.3 37.3-.9.4-1.1.1-1.1 0-1.1-.3-98.1-38.3-.7-.4-.4-.6.1-.5.5-.6 58.3-37.3 2-.5 1.1 0 1.1.3z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M248.6 154.3l-.1.6-.5.5-58.3 37.3-.9.4-2.2.1-1.1-.3-98.1-38.3-.7-.4-.4-.6"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M248.6 154.3l-1.2.9-58.2 37.2-1.6.5-1.7-.3-98-38.2-.6-.4-1-.4"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M86.3 153.6l.1-.5.5-.6 58.3-37.3 2-.5 1.1 0 1.1.3 98.1 38.3.7.4.4.6m0 1.9l-.1.6-.5.5-58.3 37.3-.9.4-1.1.2-2.2-.3-98.1-38.3-.7-.5-.4-.5m162.3-1.3l0 1.9m-162.3-2.6l0 2"
      />
      <g className="laper2-empty-drawing-dots" data-tone="lo">
        <circle cx="149.5" cy="121.5" r="0.55" />
        <circle cx="142.4" cy="126.1" r="0.55" />
        <circle cx="135.3" cy="130.6" r="0.55" />
        <circle cx="128.2" cy="135.2" r="0.55" />
        <circle cx="121.1" cy="139.7" r="0.55" />
        <circle cx="114" cy="144.3" r="0.55" />
        <circle cx="106.9" cy="148.9" r="0.55" />
        <circle cx="99.7" cy="153.4" r="0.55" />
        <circle cx="158.1" cy="124.9" r="0.55" />
        <circle cx="150.9" cy="129.4" r="0.55" />
        <circle cx="143.8" cy="134" r="0.55" />
        <circle cx="136.7" cy="138.5" r="0.55" />
        <circle cx="129.6" cy="143.1" r="0.55" />
        <circle cx="122.5" cy="147.6" r="0.55" />
        <circle cx="115.4" cy="152.2" r="0.55" />
        <circle cx="108.3" cy="156.7" r="0.55" />
        <circle cx="166.6" cy="128.2" r="0.55" />
        <circle cx="159.5" cy="132.7" r="0.55" />
        <circle cx="152.3" cy="137.3" r="0.55" />
        <circle cx="145.2" cy="141.8" r="0.55" />
        <circle cx="138.1" cy="146.4" r="0.55" />
        <circle cx="131" cy="151" r="0.55" />
        <circle cx="123.9" cy="155.5" r="0.55" />
        <circle cx="116.8" cy="160.1" r="0.55" />
        <circle cx="175.1" cy="131.5" r="0.55" />
        <circle cx="168" cy="136.1" r="0.55" />
        <circle cx="160.9" cy="140.6" r="0.55" />
        <circle cx="153.8" cy="145.2" r="0.55" />
        <circle cx="146.6" cy="149.7" r="0.55" />
        <circle cx="139.5" cy="154.3" r="0.55" />
        <circle cx="132.4" cy="158.8" r="0.55" />
        <circle cx="125.3" cy="163.4" r="0.55" />
        <circle cx="183.6" cy="134.8" r="0.55" />
        <circle cx="176.5" cy="139.4" r="0.55" />
        <circle cx="169.4" cy="144" r="0.55" />
        <circle cx="162.3" cy="148.5" r="0.55" />
        <circle cx="155.2" cy="153.1" r="0.55" />
        <circle cx="148" cy="157.6" r="0.55" />
        <circle cx="140.9" cy="162.2" r="0.55" />
        <circle cx="133.8" cy="166.7" r="0.55" />
        <circle cx="192.1" cy="138.2" r="0.55" />
        <circle cx="185" cy="142.7" r="0.55" />
        <circle cx="177.9" cy="147.3" r="0.55" />
        <circle cx="170.8" cy="151.8" r="0.55" />
        <circle cx="163.7" cy="156.4" r="0.55" />
        <circle cx="156.6" cy="160.9" r="0.55" />
        <circle cx="149.4" cy="165.5" r="0.55" />
        <circle cx="142.3" cy="170" r="0.55" />
        <circle cx="200.6" cy="141.5" r="0.55" />
        <circle cx="193.5" cy="146.1" r="0.55" />
        <circle cx="186.4" cy="150.6" r="0.55" />
        <circle cx="179.3" cy="155.2" r="0.55" />
        <circle cx="172.2" cy="159.7" r="0.55" />
        <circle cx="165.1" cy="164.3" r="0.55" />
        <circle cx="158" cy="168.8" r="0.55" />
        <circle cx="150.8" cy="173.4" r="0.55" />
        <circle cx="209.2" cy="144.8" r="0.55" />
        <circle cx="202" cy="149.4" r="0.55" />
        <circle cx="194.9" cy="153.9" r="0.55" />
        <circle cx="187.8" cy="158.5" r="0.55" />
        <circle cx="180.7" cy="163" r="0.55" />
        <circle cx="173.6" cy="167.6" r="0.55" />
        <circle cx="166.5" cy="172.1" r="0.55" />
        <circle cx="159.4" cy="176.7" r="0.55" />
        <circle cx="217.7" cy="148.2" r="0.55" />
        <circle cx="210.6" cy="152.7" r="0.55" />
        <circle cx="203.4" cy="157.3" r="0.55" />
        <circle cx="196.3" cy="161.8" r="0.55" />
        <circle cx="189.2" cy="166.4" r="0.55" />
        <circle cx="182.1" cy="170.9" r="0.55" />
        <circle cx="175" cy="175.5" r="0.55" />
        <circle cx="167.9" cy="180" r="0.55" />
        <circle cx="226.2" cy="151.5" r="0.55" />
        <circle cx="219.1" cy="156" r="0.55" />
        <circle cx="212" cy="160.6" r="0.55" />
        <circle cx="204.9" cy="165.1" r="0.55" />
        <circle cx="197.7" cy="169.7" r="0.55" />
        <circle cx="190.6" cy="174.2" r="0.55" />
        <circle cx="183.5" cy="178.8" r="0.55" />
        <circle cx="176.4" cy="183.3" r="0.55" />
        <circle cx="234.7" cy="154.8" r="0.55" />
        <circle cx="227.6" cy="159.4" r="0.55" />
        <circle cx="220.5" cy="163.9" r="0.55" />
        <circle cx="213.4" cy="168.5" r="0.55" />
        <circle cx="206.3" cy="173" r="0.55" />
        <circle cx="199.1" cy="177.6" r="0.55" />
        <circle cx="192" cy="182.1" r="0.55" />
        <circle cx="184.9" cy="186.7" r="0.55" />
      </g>
      <path
        className="laper2-empty-drawing-fill"
        d="M240.6 159.6l.5-.5 4.6-3 .9-.3 1.1-.1 1.1.2 3.8 1.5.7.5.1.6 0 1.9-.4.5-4.6 3-.9.3-1.2.1-1-.2-3.8-1.5-.7-.5-.2-.6z"
      />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="0"
        d="M248.4 163.9l-.9.3 0-1.9.9-.4 4.6-2.9.4-.5 0 1.9-.4.5z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M247.5 164.2l-1.2.1 0-1.9 1.2-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M246.3 164.3l-1-.2 0-2 1 .3z" />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="3"
        d="M240.8 162.1l-.2-.6 0-1.9.2.6.7.4 3.8 1.5 0 2-3.8-1.5z"
      />
      <path
        className="laper2-empty-drawing-top"
        d="M252.6 157.4l.7.5.1.6-.4.5-4.6 2.9-.9.4-1.2.1-1-.3-3.8-1.5-.7-.4-.2-.6.5-.5 4.6-3 .9-.3 1.1-.1 1.1.2z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M253.4 158.5l-.4.5-4.6 2.9-.9.4-1.2.1-1-.3-3.8-1.5-.7-.4-.2-.6"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M240.6 159.6l.5-.5 4.6-3 .9-.3 1.1-.1 1.1.2 3.8 1.5.7.5.1.6m0 1.9l-.4.5-4.6 3-.9.3-1.2.1-1-.2-3.8-1.5-.7-.5-.2-.6m12.8-3l0 1.9m-12.8-.8l0 1.9"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M190.1 191.9l.5-.5 4.6-3 .9-.3 1.1-.1 1.1.2 3.8 1.5.7.5.2.6 0 1.9-.5.5-4.6 3-.9.3-1.1.1-1.1-.2-3.8-1.5-.7-.5-.2-.6z"
      />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="0"
        d="M197.9 196.2l-.9.3 0-1.9.9-.4 4.6-2.9.5-.5 0 1.9-.5.5z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M197 196.5l-1.1.1 0-1.9 1.1-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M195.9 196.6l-1.1-.2 0-2 1.1.3z" />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="3"
        d="M190.3 194.4l-.2-.6 0-1.9.2.6.7.4 3.8 1.5 0 2-3.8-1.5z"
      />
      <path
        className="laper2-empty-drawing-top"
        d="M202.1 189.7l.7.5.2.6-.5.5-4.6 2.9-.9.4-1.1.1-1.1-.3-3.8-1.5-.7-.4-.2-.6.5-.5 4.6-3 .9-.3 1.1-.1 1.1.2z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M203 190.8l-.5.5-4.6 2.9-.9.4-1.1.1-1.1-.3-3.8-1.5-.7-.4-.2-.6"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M190.1 191.9l.5-.5 4.6-3 .9-.3 1.1-.1 1.1.2 3.8 1.5.7.5.2.6m0 1.9l-.5.5-4.6 3-.9.3-1.1.1-1.1-.2-3.8-1.5-.7-.5-.2-.6m12.9-3l0 1.9m-12.9-.8l0 1.9"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M145.9 100.4l.1-.2 1.1-.6.4.1 101.9 39.8.2.2 0 14.5-.1.2-.7.5-.4.1-.4-.1-101.9-39.8-.2-.2z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M248.8 154.9l0-14.6.7-.4.1-.2 0 14.5-.1.2z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M248.8 154.9l-.4.1 0-14.5.4-.2z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M248.4 155l-.4-.1 0-14.5.4.1z" />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="3"
        d="M145.9 114.9l0-14.5.2.2 101.9 39.8 0 14.5-101.9-39.8z"
      />
      <path
        className="laper2-empty-drawing-top"
        d="M249.4 139.5l.2.2-.1.2-1.1.6-.4-.1-101.9-39.8-.2-.2.1-.2 1.1-.6.4.1z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M249.6 139.7l-.1.2-1.1.6-.4-.1-101.9-39.8-.2-.2"
      />
      <path className="laper2-empty-drawing-line" data-tone="faint" d="M249.6 139.7l-.6.1-.6.3 0 .1-101.9-39.8-.6 0" />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M145.9 100.4l.1-.2 1.1-.6.4.1 101.9 39.8.2.2m0 14.5l-.1.2-.7.5-.4.1-.4-.1-101.9-39.8-.2-.2m103.7 24.8l0 14.5m-103.7-53.8l0 14.5"
      />
      <g className="laper2-empty-drawing-dots" data-tone="lo">
        <circle cx="154.5" cy="113.2" r="0.55" />
        <circle cx="154.5" cy="108.4" r="0.55" />
        <circle cx="163" cy="116.5" r="0.55" />
        <circle cx="163" cy="111.7" r="0.55" />
        <circle cx="171.5" cy="119.9" r="0.55" />
        <circle cx="171.5" cy="115" r="0.55" />
        <circle cx="180" cy="123.2" r="0.55" />
        <circle cx="180" cy="118.4" r="0.55" />
        <circle cx="188.5" cy="126.5" r="0.55" />
        <circle cx="188.5" cy="121.7" r="0.55" />
        <circle cx="197.1" cy="129.9" r="0.55" />
        <circle cx="197.1" cy="125" r="0.55" />
        <circle cx="205.6" cy="133.2" r="0.55" />
        <circle cx="205.6" cy="128.3" r="0.55" />
        <circle cx="214.1" cy="136.5" r="0.55" />
        <circle cx="214.1" cy="131.7" r="0.55" />
        <circle cx="222.6" cy="139.8" r="0.55" />
        <circle cx="222.6" cy="135" r="0.55" />
        <circle cx="231.1" cy="143.2" r="0.55" />
        <circle cx="231.1" cy="138.3" r="0.55" />
        <circle cx="239.6" cy="146.5" r="0.55" />
        <circle cx="239.6" cy="141.6" r="0.55" />
      </g>
      <path
        className="laper2-empty-drawing-fill"
        d="M134.3 113.8l.8-1.1 1.8-.6 2.2-.2 2.1.5 1.3.9.3 1.1 0 2.5-.9 1.1-1.8.6-2.2.2-2-.5-1.4-.9-.2-1.1z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M140.1 116l1.8-.6.9-1 0 2.5-.9 1.1-1.8.6z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M140.1 118.6l-2.2.2 0-2.6 2.2-.2z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M137.9 118.8l-2-.5 0-2.6 2 .5z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M134.3 116.3l0-2.5.2 1.1 1.4.8 0 2.6-1.4-.9z" />
      <path
        className="laper2-empty-drawing-top"
        d="M141.9 115.4l-1.8.6-2.2.2-2-.5-1.4-.8-.2-1.1.8-1.1 1.8-.6 2.2-.2 2.1.5 1.3.9.3 1.1z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M142.8 114.4l-.9 1-1.8.6-2.2.2-2-.5-1.4-.8-.2-1.1"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M134.3 113.8l.8-1.1 1.8-.6 2.2-.2 2.1.5 1.3.9.3 1.1m0 2.5l-.9 1.1-1.8.6-2.2.2-2-.5-1.4-.9-.2-1.1m0-2.5l0 2.5m8.5-1.9l0 2.5"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M135.7 85.6l.6-.8 1.4-.5 1.8 0 1.3.6.5.8 0 28.4-.6.8-1.4.5-1.7 0-1.4-.6-.5-.8z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M139.3 87l1.4-.5.6-.8 0 28.4-.6.8-1.4.5z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M139.3 115.4l-1.7 0 0-28.4 1.7 0z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M135.7 114l0-28.4.5.8 1.4.6 0 28.4-1.4-.6z" />
      <path
        className="laper2-empty-drawing-top"
        d="M140.7 86.5l-1.4.5-1.7 0-1.4-.6-.5-.8.6-.8 1.4-.5 1.8 0 1.3.6.5.8z"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M135.7 85.6l.6-.8 1.4-.5 1.8 0 1.3.6.5.8m0 28.4l-.6.8-1.4.5-1.7 0-1.4-.6-.5-.8m0-28.4l0 28.4m5.6-28.3l0 28.4"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M134.3 82.8l.8-1 1.8-.7 2.2-.2 2.1.5 1.3.9.3 1.1 0 2.6-.9 1-1.8.6-2.2.2-2-.5-1.4-.8-.2-1.1z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M140.1 85.1l1.8-.7.9-1 0 2.6-.9 1-1.8.6z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M140.1 87.6l-2.2.2 0-2.6 2.2-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M137.9 87.8l-2-.5 0-2.5 2 .4z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M134.3 85.4l0-2.6.2 1.1 1.4.9 0 2.5-1.4-.8z" />
      <path
        className="laper2-empty-drawing-top"
        d="M141.9 84.4l-1.8.7-2.2.1-2-.4-1.4-.9-.2-1.1.8-1 1.8-.7 2.2-.2 2.1.5 1.3.9.3 1.1z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M142.8 83.4l-.9 1-1.8.7-2.2.1-2-.4-1.4-.9-.2-1.1"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M134.3 82.8l.8-1 1.8-.7 2.2-.2 2.1.5 1.3.9.3 1.1m0 2.6l-.9 1-1.8.6-2.2.2-2-.5-1.4-.8-.2-1.1m0-2.6l0 2.6m8.5-2l0 2.6"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M83.8 146.1l.9-1.1 1.7-.6 2.2-.2 2.1.5 1.3.9.3 1.1 0 2.5-.9 1.1-1.8.6-2.2.2-2-.5-1.3-.9-.3-1.1z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M89.6 148.4l1.8-.7.9-1 0 2.5-.9 1.1-1.8.6z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M89.6 150.9l-2.2.2 0-2.6 2.2-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M87.4 151.1l-2-.5 0-2.5 2 .4z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M83.8 148.6l0-2.5.3 1.1 1.3.9 0 2.5-1.3-.9z" />
      <path
        className="laper2-empty-drawing-top"
        d="M91.4 147.7l-1.8.7-2.2.1-2-.4-1.3-.9-.3-1.1.9-1.1 1.7-.6 2.2-.2 2.1.5 1.3.9.3 1.1z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M92.3 146.7l-.9 1-1.8.7-2.2.1-2-.4-1.3-.9-.3-1.1"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M83.8 146.1l.9-1.1 1.7-.6 2.2-.2 2.1.5 1.3.9.3 1.1m0 2.5l-.9 1.1-1.8.6-2.2.2-2-.5-1.3-.9-.3-1.1m0-2.5l0 2.5m8.5-1.9l0 2.5"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M85.2 117.9l.6-.8 1.5-.5 1.7 0 1.3.6.5.8 0 28.4-.6.8-1.4.5-1.7 0-1.4-.6-.5-.8z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M88.8 119.3l1.4-.5.6-.8 0 28.4-.6.8-1.4.5z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M88.8 147.7l-1.7 0 0-28.4 1.7 0z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M85.2 146.3l0-28.4.5.8 1.4.6 0 28.4-1.4-.6z" />
      <path
        className="laper2-empty-drawing-top"
        d="M90.2 118.8l-1.4.5-1.7 0-1.4-.6-.5-.8.6-.8 1.5-.5 1.7 0 1.3.6.5.8z"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M85.2 117.9l.6-.8 1.5-.5 1.7 0 1.3.6.5.8m0 28.4l-.6.8-1.4.5-1.7 0-1.4-.6-.5-.8m0-28.4l0 28.4m5.6-28.3l0 28.4"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M83.8 115.1l.9-1 1.7-.7 2.2-.1 2.1.4 1.3.9.3 1.1 0 2.6-.9 1-1.8.6-2.2.2-2-.5-1.3-.8-.3-1.1z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M89.6 117.4l1.8-.7.9-1 0 2.6-.9 1-1.8.6z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M89.6 119.9l-2.2.2 0-2.6 2.2-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M87.4 120.1l-2-.5 0-2.5 2 .4z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M83.8 117.7l0-2.6.3 1.1 1.3.9 0 2.5-1.3-.8z" />
      <path
        className="laper2-empty-drawing-top"
        d="M91.4 116.7l-1.8.7-2.2.1-2-.4-1.3-.9-.3-1.1.9-1 1.7-.7 2.2-.1 2.1.4 1.3.9.3 1.1z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M92.3 115.7l-.9 1-1.8.7-2.2.1-2-.4-1.3-.9-.3-1.1"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M83.8 115.1l.9-1 1.7-.7 2.2-.1 2.1.4 1.3.9.3 1.1m0 2.6l-.9 1-1.8.6-2.2.2-2-.5-1.3-.8-.3-1.1m0-2.6l0 2.6m8.5-2l0 2.6"
      />
      <path className="laper2-empty-drawing-fill" d="M85.1 147.9l4.6-4.4 56-43.1 1.7.7 0 14.5-60.6 38.8-1.7-.7z" />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M147.4 115.6l-60.6 38.8 0-5.8 4.6-4.4 56-43.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M85.1 153.7l0-5.8 1.7.7 0 5.8z" />
      <path className="laper2-empty-drawing-top" d="M85.1 147.9l4.6-4.4 56-43.1 1.7.7-56 43.1-4.6 4.4z" />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M86.8 154.4l0-5.8m-1.7-.7l1.7.7m0 0l4.6-4.4m0 0l56-43.1"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M85.1 147.9l4.6-4.4 56-43.1 1.7.7 0 14.5-60.6 38.8-1.7-.7z"
      />
      <path className="laper2-empty-drawing-fill" d="M186.1 187.4l4.6-4.4 56-43.1 1.8.7 0 14.5-60.6 38.8-1.8-.7z" />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M248.5 155.1l-60.6 38.8 0-5.8 4.6-4.4 56-43.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M186.1 193.2l0-5.8 1.8.7 0 5.8z" />
      <path className="laper2-empty-drawing-top" d="M186.1 187.4l4.6-4.4 56-43.1 1.8.7-56 43.1-4.6 4.4z" />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M187.9 193.9l0-5.8m-1.8-.7l1.8.7m0 0l4.6-4.4m0 0l56-43.1"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M186.1 187.4l4.6-4.4 56-43.1 1.8.7 0 14.5-60.6 38.8-1.8-.7z"
      />
      <path className="laper2-empty-drawing-top" d="M232.7 162.7l-18.4 11.7 0-6.1 18.4-14z" />
      <path className="laper2-empty-drawing-line" data-tone="mid" d="M232.7 162.7l-18.4 11.7 0-6.1 18.4-14z" />
      <path className="laper2-empty-drawing-line" data-tone="lo" d="M230.4 161.2l-12.6 8.1m12.6-10.2l-8 5.2" />
      <g className="laper2-empty-drawing-dots" data-tone="mid">
        <circle cx="234.5" cy="157.6" r="0.45" />
        <circle cx="212.5" cy="172.4" r="0.45" />
      </g>
      <path
        className="laper2-empty-drawing-fill"
        d="M87 148.6l.1-.2.9-.5.5-.1 34.7 13.6.1.1 0 5.8-1.2.8-.3-.1-34.7-13.5-.1-.1z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M122.3 168l0-5.8 1-.7 0 5.8z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M122.3 168l-.2.1 0-5.8.2-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M122.1 168.1l-.3-.1 0-5.8.3.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M121.8 168l-34.7-13.5-.1-.1 0-5.8 34.8 13.6z" />
      <path className="laper2-empty-drawing-top" d="M123.2 161.4l.1.1-.1.1-.9.6-.2.1-.3-.1-34.8-13.6.1-.2.9-.5.5-.1z" />
      <path className="laper2-empty-drawing-line" data-tone="faint" d="M123.3 161.5l-1.2.8-.3-.1-34.8-13.6" />
      <path className="laper2-empty-drawing-line" data-tone="faint" d="M123.3 161.5l-.6 0-.7.5-34.4-13.5-.6.1" />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M87 148.6l.1-.2.9-.5.5-.1 34.8 13.7m0 5.8l-1.2.8-.3-.1-34.8-13.6m36.3 7.1l0 5.8m-36.3-18.7l0 5.8"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M122.2 166.2l1-.7.3-.1.3.1 28.2 11 .1.1 0 1.9-.1.2-.9.6-.5 0-28.2-11-.2-.1z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M151.1 179.3l0-2 1-.7 0 1.9-.1.2z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M151.1 179.3l-.2 0 0-1.9.2-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M150.9 179.3l-.3 0 0-1.9.3 0z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M122.2 168.2l0-2 28.4 11.2 0 1.9z" />
      <path className="laper2-empty-drawing-top" d="M152 176.5l.1.1-.1.1-.9.6-.5.1-28.4-11.2 1-.7.3-.1.3.1z" />
      <path className="laper2-empty-drawing-line" data-tone="faint" d="M152.1 176.6l-1 .7-.5.1-28.4-11.2" />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M122.2 166.2l1-.7.3-.1.3.1 28.3 11.1m0 1.9l-.1.2-.9.6-.5 0-28.4-11.1m29.9 8.4l0 1.9m-29.9-12.3l0 2"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M151 173.6l.1-.2.9-.5.5-.1 34.7 13.6.1.1 0 5.9-1.2.7-.3 0-34.8-13.7z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M187.3 192.3l0 .1-1 .6 0-5.8 1-.6 0-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M186.3 193l-.2.1 0-5.8.2-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M186.1 193.1l-.3 0 0-5.9.3.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M151 179.4l0-5.8 34.8 13.6 0 5.9z" />
      <path className="laper2-empty-drawing-top" d="M187.2 186.4l.1.2-1 .6-.2.1-.3-.1-34.8-13.6.1-.2.9-.5.5-.1z" />
      <path className="laper2-empty-drawing-line" data-tone="faint" d="M187.3 186.5l0 .1-1.2.7-.3-.1-34.8-13.6" />
      <path className="laper2-empty-drawing-line" data-tone="faint" d="M187.3 186.5l-.5 0-.8.5-34.4-13.5-.6.1" />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M151 173.6l.1-.2.9-.5.5-.1 34.8 13.7m0 5.8l0 .1-1 .6-.5.1-34.8-13.7m36.3 7.1l0 5.8m-36.3-18.7l0 5.8"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M242.6 156.1l.9-1 1.8-.7 2.2-.1 2 .4 1.4.9.2 1.1 0 2.6-.8 1-1.8.7-2.2.1-2.1-.4-1.3-.9-.3-1.1z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M248.5 158.4l1.8-.7.8-1 0 2.6-.8 1-1.8.7z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M248.5 161l-2.2.1 0-2.6 2.2-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M246.3 161.1l-2.1-.4 0-2.6 2.1.4z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M242.6 158.7l0-2.6.3 1.1 1.3.9 0 2.6-1.3-.9z" />
      <path
        className="laper2-empty-drawing-top"
        d="M250.3 157.7l-1.8.7-2.2.1-2.1-.4-1.3-.9-.3-1.1.9-1 1.8-.7 2.2-.1 2 .4 1.4.9.2 1.1z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M251.1 156.7l-.8 1-1.8.7-2.2.1-2.1-.4-1.3-.9-.3-1.1"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M242.6 156.1l.9-1 1.8-.7 2.2-.1 2 .4 1.4.9.2 1.1m0 2.6l-.8 1-1.8.7-2.2.1-2.1-.4-1.3-.9-.3-1.1m0-2.6l0 2.6m8.5-2l0 2.6"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M244.1 127.9l.6-.8 1.4-.5 1.7.1 1.4.5.5.8 0 28.4-.6.9-1.4.4-1.8 0-1.3-.5-.5-.9z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M247.7 129.3l1.4-.5.6-.8 0 28.4-.6.9-1.4.4z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M247.7 157.7l-1.8 0 0-28.4 1.8 0z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M244.1 156.3l0-28.4.5.9 1.3.5 0 28.4-1.3-.5z" />
      <path
        className="laper2-empty-drawing-top"
        d="M249.1 128.8l-1.4.5-1.8 0-1.3-.5-.5-.9.6-.8 1.4-.5 1.7.1 1.4.5.5.8z"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M244.1 127.9l.6-.8 1.4-.5 1.7.1 1.4.5.5.8m0 28.4l-.6.9-1.4.4-1.8 0-1.3-.5-.5-.9m0-28.4l0 28.4m5.6-28.3l0 28.4"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M242.6 125.1l.9-1 1.8-.7 2.2-.1 2 .4 1.4.9.2 1.1 0 2.6-.8 1-1.8.7-2.2.1-2.1-.4-1.3-.9-.3-1.1z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M248.5 127.4l1.8-.7.8-1 0 2.6-.8 1-1.8.7z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M248.5 130l-2.2.1 0-2.6 2.2-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M246.3 130.1l-2.1-.4 0-2.6 2.1.4z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M242.6 127.7l0-2.6.3 1.1 1.3.9 0 2.6-1.3-.9z" />
      <path
        className="laper2-empty-drawing-top"
        d="M250.3 126.7l-1.8.7-2.2.1-2.1-.4-1.3-.9-.3-1.1.9-1 1.8-.7 2.2-.1 2 .4 1.4.9.2 1.1z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M251.1 125.7l-.8 1-1.8.7-2.2.1-2.1-.4-1.3-.9-.3-1.1"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M242.6 125.1l.9-1 1.8-.7 2.2-.1 2 .4 1.4.9.2 1.1m0 2.6l-.8 1-1.8.7-2.2.1-2.1-.4-1.3-.9-.3-1.1m0-2.6l0 2.6m8.5-2l0 2.6"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M192.2 188.4l.8-1 1.8-.7 2.2-.1 2 .4 1.4.9.2 1.1 0 2.6-.8 1-1.8.7-2.2.1-2-.4-1.4-.9-.2-1.1z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M198 190.7l1.8-.7.8-1 0 2.6-.8 1-1.8.7z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M198 193.3l-2.2.1 0-2.6 2.2-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M195.8 193.4l-2-.4 0-2.6 2 .4z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M192.2 191l0-2.6.2 1.1 1.4.9 0 2.6-1.4-.9z" />
      <path
        className="laper2-empty-drawing-top"
        d="M199.8 190l-1.8.7-2.2.1-2-.4-1.4-.9-.2-1.1.8-1 1.8-.7 2.2-.1 2 .4 1.4.9.2 1.1z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M200.6 189l-.8 1-1.8.7-2.2.1-2-.4-1.4-.9-.2-1.1"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M192.2 188.4l.8-1 1.8-.7 2.2-.1 2 .4 1.4.9.2 1.1m0 2.6l-.8 1-1.8.7-2.2.1-2-.4-1.4-.9-.2-1.1m0-2.6l0 2.6m8.4-2l0 2.6"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M193.6 160.2l.6-.8 1.4-.4 1.8 0 1.3.5.5.8 0 28.4-.6.9-1.4.4-1.8 0-1.3-.5-.5-.9z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M197.2 161.6l1.4-.4.6-.9 0 28.4-.6.9-1.4.4z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M197.2 190l-1.8 0 0-28.4 1.8 0z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M193.6 188.6l0-28.4.5.9 1.3.5 0 28.4-1.3-.5z" />
      <path
        className="laper2-empty-drawing-top"
        d="M198.6 161.2l-1.4.4-1.8 0-1.3-.5-.5-.9.6-.8 1.4-.4 1.8 0 1.3.5.5.8z"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M193.6 160.2l.6-.8 1.4-.4 1.8 0 1.3.5.5.8m0 28.4l-.6.9-1.4.4-1.8 0-1.3-.5-.5-.9m0-28.4l0 28.4m5.6-28.3l0 28.4"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M192.2 157.4l.8-1 1.8-.7 2.2-.1 2 .4 1.4.9.2 1.1 0 2.6-.8 1-1.8.7-2.2.1-2-.4-1.4-.9-.2-1.1z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M198 159.7l1.8-.7.8-1 0 2.6-.8 1-1.8.7z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M198 162.3l-2.2.1 0-2.6 2.2-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M195.8 162.4l-2-.4 0-2.6 2 .4z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M192.2 160l0-2.6.2 1.1 1.4.9 0 2.6-1.4-.9z" />
      <path
        className="laper2-empty-drawing-top"
        d="M199.8 159l-1.8.7-2.2.1-2-.4-1.4-.9-.2-1.1.8-1 1.8-.7 2.2-.1 2 .4 1.4.9.2 1.1z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M200.6 158l-.8 1-1.8.7-2.2.1-2-.4-1.4-.9-.2-1.1"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M192.2 157.4l.8-1 1.8-.7 2.2-.1 2 .4 1.4.9.2 1.1m0 2.6l-.8 1-1.8.7-2.2.1-2-.4-1.4-.9-.2-1.1m0-2.6l0 2.6m8.4-2l0 2.6"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M131.9 81.6l.5-.5 4.6-2.9.9-.4 1.2 0 1 .2 3.8 1.5.7.4.2.6 0 1.9-.5.6-4.6 2.9-.9.4-1.1 0-1.1-.2-3.8-1.5-.7-.4-.2-.6z"
      />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="0"
        d="M139.7 85.9l-.9.4 0-2 .9-.3 4.6-3 .5-.5 0 1.9-.5.6z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M138.8 86.3l-1.1 0 0-1.9 1.1-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M137.7 86.3l-1.1-.2 0-1.9 1.1.2z" />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="3"
        d="M132.1 84.2l-.2-.6 0-2 .2.6.7.5 3.8 1.5 0 1.9-3.8-1.5z"
      />
      <path
        className="laper2-empty-drawing-top"
        d="M143.9 79.5l.7.4.2.6-.5.5-4.6 3-.9.3-1.1.1-1.1-.2-3.8-1.5-.7-.5-.2-.6.5-.5 4.6-2.9.9-.4 1.2 0 1 .2z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M144.8 80.5l-.5.5-4.6 3-.9.3-1.1.1-1.1-.2-3.8-1.5-.7-.5-.2-.6"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M131.9 81.6l.5-.5 4.6-2.9.9-.4 1.2 0 1 .2 3.8 1.5.7.4.2.6m0 1.9l-.5.6-4.6 2.9-.9.4-1.1 0-1.1-.2-3.8-1.5-.7-.4-.2-.6m12.9-3.1l0 1.9m-12.9-.8l0 2"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M81.5 114l.4-.6 4.6-2.9.9-.4 1.2 0 1 .2 3.9 1.5.7.4.1.6 0 2-.5.5-4.5 2.9-1 .4-1.1 0-1.1-.2-3.8-1.5-.7-.4z"
      />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="0"
        d="M89.3 118.2l-1 .4 0-2 1-.3 4.5-3 .5-.5 0 2-.5.5z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M88.3 118.6l-1.1 0 0-1.9 1.1-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M87.2 118.6l-1.1-.2 0-1.9 1.1.2z" />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="3"
        d="M81.6 116.5l-.1-2.5.1.5.7.5 3.8 1.5 0 1.9-3.8-1.5z"
      />
      <path
        className="laper2-empty-drawing-top"
        d="M93.5 111.8l.7.4.1.6-.5.5-4.5 3-1 .3-1.1.1-1.1-.2-3.8-1.5-.7-.5-.1-.5.4-.6 4.6-2.9.9-.4 1.2 0 1 .2z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M94.3 112.8l-.5.5-4.5 3-1 .3-1.1.1-1.1-.2-3.8-1.5-.7-.5-.1-.5"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M81.5 114l.4-.6 4.6-2.9.9-.4 1.2 0 1 .2 3.9 1.5.7.4.1.6m0 2l-.5.5-4.5 2.9-1 .4-1.1 0-1.1-.2-3.8-1.5-.7-.4-.1-.6m12.8-3.1l0 2m-12.8-.8l0 1.9"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M86.3 118.1l.1-.6.5-.5 58.3-37.3.9-.4 2.2-.1 1.1.3 98.1 38.3.7.4.4.6 0 1.9-.1.6-.5.5-58.3 37.3-.9.4-1.1.2-2.2-.3-98.1-38.3-.7-.5-.4-.5z"
      />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="0"
        d="M248 121.8l-58.3 37.3-.9.4 0-1.9.9-.4 58.3-37.3.5-.5.1-.6-.1 2.5z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M188.8 159.5l-1.1.2 0-2 1.1-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M185.5 159.4l0-2 1.1.3 1.1 0 0 2z" />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="3"
        d="M185.5 159.4l-98.1-38.3-.7-.5-.4-.5 0-2 .4.6.7.4 98.1 38.3z"
      />
      <path
        className="laper2-empty-drawing-top"
        d="M247.5 117.8l.7.4.4.6-.1.6-.5.5-58.3 37.3-.9.4-1.1.1-1.1 0-1.1-.3-98.1-38.3-.7-.4-.4-.6.1-.6.5-.5 58.3-37.3.9-.4 1.1-.1 1.1 0 1.1.3z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M248.6 118.8l-.1.6-.5.5-58.3 37.3-.9.4-2.2.1-1.1-.3-98.1-38.3-.7-.4-.4-.6"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M248.6 118.8l-1.2.9-58.2 37.2-1.6.5-1.7-.3-99.6-39"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M86.3 118.1l.1-.6.5-.5 58.3-37.3.9-.4 2.2-.1 1.1.3 98.1 38.3.7.4.4.6m0 1.9l-.1.6-.5.5-58.3 37.3-.9.4-1.1.2-2.2-.3-98.1-38.3-.7-.5-.4-.5m162.3-1.3l0 1.9m-162.3-2.6l0 2"
      />
      <g className="laper2-empty-drawing-dots" data-tone="lo">
        <circle cx="149.5" cy="86" r="0.55" />
        <circle cx="142.4" cy="90.6" r="0.55" />
        <circle cx="135.3" cy="95.1" r="0.55" />
        <circle cx="128.2" cy="99.7" r="0.55" />
        <circle cx="121.1" cy="104.2" r="0.55" />
        <circle cx="114" cy="108.8" r="0.55" />
        <circle cx="106.9" cy="113.3" r="0.55" />
        <circle cx="99.7" cy="117.9" r="0.55" />
        <circle cx="158.1" cy="89.4" r="0.55" />
        <circle cx="150.9" cy="93.9" r="0.55" />
        <circle cx="143.8" cy="98.5" r="0.55" />
        <circle cx="136.7" cy="103" r="0.55" />
        <circle cx="129.6" cy="107.6" r="0.55" />
        <circle cx="122.5" cy="112.1" r="0.55" />
        <circle cx="115.4" cy="116.7" r="0.55" />
        <circle cx="108.3" cy="121.2" r="0.55" />
        <circle cx="166.6" cy="92.7" r="0.55" />
        <circle cx="159.5" cy="97.2" r="0.55" />
        <circle cx="152.3" cy="101.8" r="0.55" />
        <circle cx="145.2" cy="106.3" r="0.55" />
        <circle cx="138.1" cy="110.9" r="0.55" />
        <circle cx="131" cy="115.4" r="0.55" />
        <circle cx="123.9" cy="120" r="0.55" />
        <circle cx="116.8" cy="124.6" r="0.55" />
        <circle cx="175.1" cy="96" r="0.55" />
        <circle cx="168" cy="100.6" r="0.55" />
        <circle cx="160.9" cy="105.1" r="0.55" />
        <circle cx="153.8" cy="109.7" r="0.55" />
        <circle cx="146.6" cy="114.2" r="0.55" />
        <circle cx="139.5" cy="118.8" r="0.55" />
        <circle cx="132.4" cy="123.3" r="0.55" />
        <circle cx="125.3" cy="127.9" r="0.55" />
        <circle cx="183.6" cy="99.3" r="0.55" />
        <circle cx="176.5" cy="103.9" r="0.55" />
        <circle cx="169.4" cy="108.4" r="0.55" />
        <circle cx="162.3" cy="113" r="0.55" />
        <circle cx="155.2" cy="117.6" r="0.55" />
        <circle cx="148" cy="122.1" r="0.55" />
        <circle cx="140.9" cy="126.7" r="0.55" />
        <circle cx="133.8" cy="131.2" r="0.55" />
        <circle cx="192.1" cy="102.7" r="0.55" />
        <circle cx="185" cy="107.2" r="0.55" />
        <circle cx="177.9" cy="111.8" r="0.55" />
        <circle cx="170.8" cy="116.3" r="0.55" />
        <circle cx="163.7" cy="120.9" r="0.55" />
        <circle cx="156.6" cy="125.4" r="0.55" />
        <circle cx="149.4" cy="130" r="0.55" />
        <circle cx="142.3" cy="134.5" r="0.55" />
        <circle cx="200.6" cy="106" r="0.55" />
        <circle cx="193.5" cy="110.5" r="0.55" />
        <circle cx="186.4" cy="115.1" r="0.55" />
        <circle cx="179.3" cy="119.7" r="0.55" />
        <circle cx="172.2" cy="124.2" r="0.55" />
        <circle cx="165.1" cy="128.8" r="0.55" />
        <circle cx="158" cy="133.3" r="0.55" />
        <circle cx="150.8" cy="137.9" r="0.55" />
        <circle cx="209.2" cy="109.3" r="0.55" />
        <circle cx="202" cy="113.9" r="0.55" />
        <circle cx="194.9" cy="118.4" r="0.55" />
        <circle cx="187.8" cy="123" r="0.55" />
        <circle cx="180.7" cy="127.5" r="0.55" />
        <circle cx="173.6" cy="132.1" r="0.55" />
        <circle cx="166.5" cy="136.6" r="0.55" />
        <circle cx="159.4" cy="141.2" r="0.55" />
        <circle cx="217.7" cy="112.7" r="0.55" />
        <circle cx="210.6" cy="117.2" r="0.55" />
        <circle cx="203.4" cy="121.8" r="0.55" />
        <circle cx="196.3" cy="126.3" r="0.55" />
        <circle cx="189.2" cy="130.9" r="0.55" />
        <circle cx="182.1" cy="135.4" r="0.55" />
        <circle cx="175" cy="140" r="0.55" />
        <circle cx="167.9" cy="144.5" r="0.55" />
        <circle cx="226.2" cy="116" r="0.55" />
        <circle cx="219.1" cy="120.5" r="0.55" />
        <circle cx="212" cy="125.1" r="0.55" />
        <circle cx="204.9" cy="129.6" r="0.55" />
        <circle cx="197.7" cy="134.2" r="0.55" />
        <circle cx="190.6" cy="138.7" r="0.55" />
        <circle cx="183.5" cy="143.3" r="0.55" />
        <circle cx="176.4" cy="147.8" r="0.55" />
        <circle cx="234.7" cy="119.3" r="0.55" />
        <circle cx="227.6" cy="123.9" r="0.55" />
        <circle cx="220.5" cy="128.4" r="0.55" />
        <circle cx="213.4" cy="133" r="0.55" />
        <circle cx="206.3" cy="137.5" r="0.55" />
        <circle cx="199.1" cy="142.1" r="0.55" />
        <circle cx="192" cy="146.6" r="0.55" />
        <circle cx="184.9" cy="151.2" r="0.55" />
      </g>
      <path
        className="laper2-empty-drawing-fill"
        d="M240.6 124.1l.5-.5 4.6-3 .9-.3 1.1-.1 1.1.2 3.8 1.5.7.5.1.6 0 1.9-.4.5-4.6 3-.9.3-1.2.1-1-.2-3.8-1.5-.7-.5-.2-.6z"
      />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="0"
        d="M248.4 128.4l-.9.3 0-1.9.9-.4 4.6-2.9.4-.5 0 1.9-.4.5z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M247.5 128.7l-1.2.1 0-2 1.2 0z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M246.3 128.8l-1-.2 0-2 1 .2z" />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="3"
        d="M240.8 126.6l-.2-.6 0-1.9.2.6.7.4 3.8 1.5 0 2-3.8-1.5z"
      />
      <path
        className="laper2-empty-drawing-top"
        d="M252.6 121.9l.7.5.1.6-.4.5-4.6 2.9-.9.4-1.2 0-1-.2-3.8-1.5-.7-.4-.2-.6.5-.5 4.6-3 .9-.3 1.1-.1 1.1.2z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M253.4 123l-.4.5-4.6 2.9-.9.4-1.2 0-1-.2-3.8-1.5-.7-.4-.2-.6"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M240.6 124.1l.5-.5 4.6-3 .9-.3 1.1-.1 1.1.2 3.8 1.5.7.5.1.6m0 1.9l-.4.5-4.6 3-.9.3-1.2.1-1-.2-3.8-1.5-.7-.5-.2-.6m12.8-3l0 1.9m-12.8-.8l0 1.9"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M190.1 156.4l.5-.5 4.6-3 .9-.3 1.1-.1 1.1.2 3.8 1.5.7.5.2.6 0 1.9-.5.5-4.6 3-.9.3-1.1.1-1.1-.2-3.8-1.5-.7-.5-.2-.6z"
      />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="0"
        d="M197.9 160.7l-.9.3 0-1.9.9-.4 4.6-2.9.5-.5 0 1.9-.5.5z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M197 161l-1.1.1 0-1.9 1.1-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M195.9 161.1l-1.1-.2 0-2 1.1.3z" />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="3"
        d="M190.3 158.9l-.2-.6 0-1.9.2.6.7.4 3.8 1.5 0 2-3.8-1.5z"
      />
      <path
        className="laper2-empty-drawing-top"
        d="M202.1 154.2l.7.5.2.6-.5.5-4.6 2.9-.9.4-1.1.1-1.1-.3-3.8-1.5-.7-.4-.2-.6.5-.5 4.6-3 .9-.3 1.1-.1 1.1.2z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M203 155.3l-.5.5-4.6 2.9-.9.4-1.1.1-1.1-.3-3.8-1.5-.7-.4-.2-.6"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M190.1 156.4l.5-.5 4.6-3 .9-.3 1.1-.1 1.1.2 3.8 1.5.7.5.2.6m0 1.9l-.5.5-4.6 3-.9.3-1.1.1-1.1-.2-3.8-1.5-.7-.5-.2-.6m12.9-3l0 1.9m-12.9-.8l0 1.9"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M145.9 64.9l.1-.2.7-.5.4-.1.4.1 101.9 39.8.2.2 0 14.5-.1.2-.7.5-.4.1-.4-.1-101.9-39.8-.2-.2z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M248.8 119.4l0-14.6.7-.4.1-.2 0 14.5-.1.2z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M248.8 119.4l-.4.1 0-14.5.4-.2z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M248.4 119.5l-.4-.1 0-14.5.4.1z" />
      <path
        className="laper2-empty-drawing-shade"
        data-shade="3"
        d="M145.9 79.4l0-14.5.2.2 101.9 39.8 0 14.5-101.9-39.8z"
      />
      <path
        className="laper2-empty-drawing-top"
        d="M249.4 104l.2.2-.1.2-1.1.6-.4-.1-101.9-39.8-.2-.2.1-.2.7-.5.4-.1.4.1z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M249.6 104.2l-.1.2-1.1.6-.4-.1-101.9-39.8-.2-.2"
      />
      <path className="laper2-empty-drawing-line" data-tone="faint" d="M249.6 104.2l-.6.1-.6.3 0 .1-101.9-39.8-.6 0" />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M145.9 64.9l.1-.2.7-.5.4-.1.4.1 101.9 39.8.2.2m0 14.5l-.1.2-.7.5-.4.1-.4-.1-101.9-39.8-.2-.2m103.7 24.8l0 14.5m-103.7-53.8l0 14.5"
      />
      <g className="laper2-empty-drawing-dots" data-tone="lo">
        <circle cx="154.5" cy="77.7" r="0.55" />
        <circle cx="154.5" cy="72.9" r="0.55" />
        <circle cx="163" cy="81" r="0.55" />
        <circle cx="163" cy="76.2" r="0.55" />
        <circle cx="171.5" cy="84.4" r="0.55" />
        <circle cx="171.5" cy="79.5" r="0.55" />
        <circle cx="180" cy="87.7" r="0.55" />
        <circle cx="180" cy="82.9" r="0.55" />
        <circle cx="188.5" cy="91" r="0.55" />
        <circle cx="188.5" cy="86.2" r="0.55" />
        <circle cx="197.1" cy="94.3" r="0.55" />
        <circle cx="197.1" cy="89.5" r="0.55" />
        <circle cx="205.6" cy="97.7" r="0.55" />
        <circle cx="205.6" cy="92.8" r="0.55" />
        <circle cx="214.1" cy="101" r="0.55" />
        <circle cx="214.1" cy="96.2" r="0.55" />
        <circle cx="222.6" cy="104.3" r="0.55" />
        <circle cx="222.6" cy="99.5" r="0.55" />
        <circle cx="231.1" cy="107.7" r="0.55" />
        <circle cx="231.1" cy="102.8" r="0.55" />
        <circle cx="239.6" cy="111" r="0.55" />
        <circle cx="239.6" cy="106.1" r="0.55" />
      </g>
      <path
        className="laper2-empty-drawing-fill"
        d="M134.3 78.3l.8-1.1 1.8-.6 2.2-.2 2.1.5 1.3.8.3 1.2 0 2.5-.9 1.1-1.8.6-2.2.2-2-.5-1.4-.9-.2-1.1z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M140.1 80.5l1.8-.6.9-1 0 2.5-.9 1.1-1.8.6z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M140.1 83.1l-2.2.2 0-2.6 2.2-.2z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M137.9 83.3l-2-.5 0-2.6 2 .5z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M134.3 80.8l0-2.5.2 1.1 1.4.8 0 2.6-1.4-.9z" />
      <path
        className="laper2-empty-drawing-top"
        d="M141.9 79.9l-1.8.6-2.2.2-2-.5-1.4-.8-.2-1.1.8-1.1 1.8-.6 2.2-.2 2.1.5 1.3.8.3 1.2z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M142.8 78.9l-.9 1-1.8.6-2.2.2-2-.5-1.4-.8-.2-1.1"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M134.3 78.3l.8-1.1 1.8-.6 2.2-.2 2.1.5 1.3.8.3 1.2m0 2.5l-.9 1.1-1.8.6-2.2.2-2-.5-1.4-.9-.2-1.1m0-2.5l0 2.5m8.5-1.9l0 2.5"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M135.7 50.1l.6-.8 1.4-.5 1.8 0 1.3.6.5.8 0 28.4-.6.8-1.4.5-1.7 0-1.4-.6-.5-.8z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M139.3 51.5l1.4-.5.6-.8 0 28.4-.6.8-1.4.5z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M139.3 79.9l-1.7 0 0-28.4 1.7 0z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M135.7 78.5l0-28.4.5.8 1.4.6 0 28.4-1.4-.6z" />
      <path className="laper2-empty-drawing-top" d="M140.7 51l-1.4.5-1.7 0-1.4-.6-.5-.8.6-.8 1.4-.5 1.8 0 1.3.6.5.8z" />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M135.7 50.1l.6-.8 1.4-.5 1.8 0 1.3.6.5.8m0 28.4l-.6.8-1.4.5-1.7 0-1.4-.6-.5-.8m0-28.4l0 28.4m5.6-28.3l0 28.4"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M134.3 47.3l.8-1.1 1.8-.6 2.2-.2 2.1.5 1.3.9.3 1.1 0 2.5-.9 1.1-1.8.6-2.2.2-2-.5-1.4-.8-.2-1.1z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M140.1 49.6l1.8-.7.9-1 0 2.5-.9 1.1-1.8.6z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M140.1 52.1l-2.2.2 0-2.6 2.2-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M137.9 52.3l-2-.5 0-2.5 2 .4z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M134.3 49.9l0-2.6.2 1.1 1.4.9 0 2.5-1.4-.8z" />
      <path
        className="laper2-empty-drawing-top"
        d="M141.9 48.9l-1.8.7-2.2.1-2-.4-1.4-.9-.2-1.1.8-1.1 1.8-.6 2.2-.2 2.1.5 1.3.9.3 1.1z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M142.8 47.9l-.9 1-1.8.7-2.2.1-2-.4-1.4-.9-.2-1.1"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M134.3 47.3l.8-1.1 1.8-.6 2.2-.2 2.1.5 1.3.9.3 1.1m0 2.5l-.9 1.1-1.8.6-2.2.2-2-.5-1.4-.8-.2-1.1m0-2.6l0 2.6m8.5-2l0 2.5"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M83.8 110.6l.9-1.1 1.7-.6 2.2-.2 2.1.5 1.3.9.3 1.1 0 2.5-.9 1.1-1.8.6-2.2.2-2-.5-1.3-.9-.3-1.1z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M89.6 112.8l1.8-.6.9-1 0 2.5-.9 1.1-1.8.6z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M89.6 115.4l-2.2.2 0-2.6 2.2-.2z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M87.4 115.6l-2-.5 0-2.6 2 .5z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M83.8 113.1l0-2.5.3 1.1 1.3.8 0 2.6-1.3-.9z" />
      <path
        className="laper2-empty-drawing-top"
        d="M91.4 112.2l-1.8.6-2.2.2-2-.5-1.3-.8-.3-1.1.9-1.1 1.7-.6 2.2-.2 2.1.5 1.3.9.3 1.1z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M92.3 111.2l-.9 1-1.8.6-2.2.2-2-.5-1.3-.8-.3-1.1"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M83.8 110.6l.9-1.1 1.7-.6 2.2-.2 2.1.5 1.3.9.3 1.1m0 2.5l-.9 1.1-1.8.6-2.2.2-2-.5-1.3-.9-.3-1.1m0-2.5l0 2.5m8.5-1.9l0 2.5"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M85.2 82.4l.6-.8 1.5-.5 1.7 0 1.3.6.5.8 0 28.4-.6.8-1.4.5-1.7 0-1.4-.6-.5-.8z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M88.8 83.8l1.4-.5.6-.8 0 28.4-.6.8-1.4.5z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M88.8 112.2l-1.7 0 0-28.4 1.7 0z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M85.2 110.8l0-28.4.5.8 1.4.6 0 28.4-1.4-.6z" />
      <path
        className="laper2-empty-drawing-top"
        d="M90.2 83.3l-1.4.5-1.7 0-1.4-.6-.5-.8.6-.8 1.5-.5 1.7 0 1.3.6.5.8z"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M85.2 82.4l.6-.8 1.5-.5 1.7 0 1.3.6.5.8m0 28.4l-.6.8-1.4.5-1.7 0-1.4-.6-.5-.8m0-28.4l0 28.4m5.6-28.3l0 28.4"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M83.8 79.6l.9-1 1.7-.7 2.2-.1 2.1.4 1.3.9.3 1.1 0 2.6-.9 1-1.8.6-2.2.2-2-.5-1.3-.8-.3-1.1z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M89.6 81.9l1.8-.7.9-1 0 2.6-.9 1-1.8.6z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M89.6 84.4l-2.2.2 0-2.6 2.2-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M87.4 84.6l-2-.5 0-2.5 2 .4z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M83.8 82.2l0-2.6.3 1.1 1.3.9 0 2.5-1.3-.8z" />
      <path
        className="laper2-empty-drawing-top"
        d="M91.4 81.2l-1.8.7-2.2.1-2-.4-1.3-.9-.3-1.1.9-1 1.7-.7 2.2-.1 2.1.4 1.3.9.3 1.1z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M92.3 80.2l-.9 1-1.8.7-2.2.1-2-.4-1.3-.9-.3-1.1"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M83.8 79.6l.9-1 1.7-.7 2.2-.1 2.1.4 1.3.9.3 1.1m0 2.6l-.9 1-1.8.6-2.2.2-2-.5-1.3-.8-.3-1.1m0-2.6l0 2.6m8.5-2l0 2.6"
      />
      <path className="laper2-empty-drawing-fill" d="M85.1 112.4l4.6-4.4 56-43.1 1.7.7 0 14.5-60.6 38.8-1.7-.7z" />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M147.4 80.1l-60.6 38.8 0-5.8 4.6-4.4 56-43.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M85.1 118.2l0-5.8 1.7.7 0 5.8z" />
      <path className="laper2-empty-drawing-top" d="M85.1 112.4l4.6-4.4 56-43.1 1.7.7-56 43.1-4.6 4.4z" />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M86.8 118.9l0-5.8m-1.7-.7l1.7.7m0 0l4.6-4.4m0 0l56-43.1"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M85.1 112.4l4.6-4.4 56-43.1 1.7.7 0 14.5-60.6 38.8-1.7-.7z"
      />
      <path className="laper2-empty-drawing-fill" d="M186.1 151.9l4.6-4.4 56-43.1 1.8.7 0 14.5-60.6 38.8-1.8-.7z" />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M248.5 119.6l-60.6 38.8 0-5.9 4.6-4.3 56-43.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M186.1 157.7l0-5.8 1.8.6 0 5.9z" />
      <path className="laper2-empty-drawing-top" d="M186.1 151.9l4.6-4.4 56-43.1 1.8.7-56 43.1-4.6 4.3z" />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M187.9 158.4l0-5.9m-1.8-.6l1.8.6m0 0l4.6-4.3m0 0l56-43.1"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M186.1 151.9l4.6-4.4 56-43.1 1.8.7 0 14.5-60.6 38.8-1.8-.7z"
      />
      <path className="laper2-empty-drawing-top" d="M232.7 127.2l-18.4 11.7 0-6.1 18.4-14z" />
      <path className="laper2-empty-drawing-line" data-tone="mid" d="M232.7 127.2l-18.4 11.7 0-6.1 18.4-14z" />
      <path className="laper2-empty-drawing-line" data-tone="lo" d="M230.4 125.7l-12.6 8.1m12.6-10.2l-8 5.2" />
      <g className="laper2-empty-drawing-dots" data-tone="mid">
        <circle cx="234.5" cy="122.1" r="0.45" />
        <circle cx="212.5" cy="136.9" r="0.45" />
      </g>
      <path
        className="laper2-empty-drawing-fill"
        d="M87 113.1l.1-.2.9-.6.5 0 34.7 13.6.1.1 0 5.8-1.2.8-.3-.1-34.7-13.5-.1-.1z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M122.3 132.5l0-5.8 1-.7 0 5.8z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M122.3 132.5l-.2.1 0-5.8.2-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M122.1 132.6l-.3-.1 0-5.8.3.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M121.8 132.5l-34.7-13.5-.1-.1 0-5.8 34.8 13.6z" />
      <path className="laper2-empty-drawing-top" d="M123.2 125.9l.1.1-.1.1-.9.6-.2.1-.3-.1-34.8-13.6.1-.2.9-.6.5 0z" />
      <path className="laper2-empty-drawing-line" data-tone="faint" d="M123.3 126l-1.2.8-.3-.1-34.8-13.6" />
      <path className="laper2-empty-drawing-line" data-tone="faint" d="M123.3 126l-.6 0-.7.5-34.4-13.5-.6.1" />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M87 113.1l.1-.2.9-.6.5 0 34.8 13.7m0 5.8l-1.2.8-.3-.1-34.8-13.6m36.3 7.1l0 5.8m-36.3-18.7l0 5.8"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M122.2 130.7l1-.7.3-.1.3.1 28.2 11 .1.1 0 1.9-.1.2-.9.6-.5 0-28.2-11-.2-.2z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M151.1 143.8l0-2 1-.7 0 1.9-.1.2z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M151.1 143.8l-.2 0 0-1.9.2-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M150.9 143.8l-.3 0 0-2 .3.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M122.2 132.6l0-1.9 28.4 11.1 0 2-28.2-11z" />
      <path className="laper2-empty-drawing-top" d="M152 141l.1.1-.1.1-.9.6-.2.1-.3-.1-28.4-11.1 1-.7.3-.1.3.1z" />
      <path className="laper2-empty-drawing-line" data-tone="faint" d="M152.1 141.1l-1.2.8-.3-.1-28.4-11.1" />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M122.2 130.7l1-.7.3-.1.3.1 28.3 11.1m0 1.9l-.1.2-.9.6-.5 0-28.2-11-.2-.2m29.9 8.5l0 1.9m-29.9-12.3l0 1.9"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M151 138.1l.1-.2.9-.5.5-.1 34.7 13.6.1.1 0 5.9-1.2.7-.3 0-34.8-13.7z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M187.3 156.8l0 .1-1 .6 0-5.8 1-.6 0-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M186.3 157.5l-.2.1 0-5.8.2-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M186.1 157.6l-.3 0 0-5.9.3.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M151 143.9l0-5.8 34.8 13.6 0 5.9z" />
      <path className="laper2-empty-drawing-top" d="M187.2 150.9l.1.2-1 .6-.2.1-.3-.1-34.8-13.6.1-.2.9-.5.5-.1z" />
      <path className="laper2-empty-drawing-line" data-tone="faint" d="M187.3 151l0 .1-1.2.7-.3-.1-34.8-13.6" />
      <path className="laper2-empty-drawing-line" data-tone="faint" d="M187.3 151l-.5 0-.8.5-34.4-13.5-.6.1" />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M151 138.1l.1-.2.9-.5.5-.1 34.8 13.7m0 5.8l0 .1-1 .6-.5.1-34.8-13.7m36.3 7.1l0 5.8m-36.3-18.7l0 5.8"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M242.6 120.6l.9-1 1.8-.7 2.2-.1 2 .4 1.4.9.2 1.1 0 2.6-.8 1-1.8.7-2.2.1-2.1-.4-1.3-.9-.3-1.1z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M248.5 122.9l1.8-.7.8-1 0 2.6-.8 1-1.8.7z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M248.5 125.5l-2.2.1 0-2.6 2.2-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M246.3 125.6l-2.1-.4 0-2.6 2.1.4z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M242.6 123.2l0-2.6.3 1.1 1.3.9 0 2.6-1.3-.9z" />
      <path
        className="laper2-empty-drawing-top"
        d="M250.3 122.2l-1.8.7-2.2.1-2.1-.4-1.3-.9-.3-1.1.9-1 1.8-.7 2.2-.1 2 .4 1.4.9.2 1.1z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M251.1 121.2l-.8 1-1.8.7-2.2.1-2.1-.4-1.3-.9-.3-1.1"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M242.6 120.6l.9-1 1.8-.7 2.2-.1 2 .4 1.4.9.2 1.1m0 2.6l-.8 1-1.8.7-2.2.1-2.1-.4-1.3-.9-.3-1.1m0-2.6l0 2.6m8.5-2l0 2.6"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M244.1 92.4l.6-.8 1.4-.5 1.7.1 1.4.5.5.8 0 28.4-.6.8-1.4.5-1.8 0-1.3-.5-.5-.9z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M247.7 93.8l1.4-.5.6-.8 0 28.4-.6.8-1.4.5z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M247.7 122.2l-1.8 0 0-28.4 1.8 0z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M244.1 120.8l0-28.4.5.9 1.3.5 0 28.4-1.3-.5z" />
      <path
        className="laper2-empty-drawing-top"
        d="M249.1 93.3l-1.4.5-1.8 0-1.3-.5-.5-.9.6-.8 1.4-.5 1.7.1 1.4.5.5.8z"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M244.1 92.4l.6-.8 1.4-.5 1.7.1 1.4.5.5.8m0 28.4l-.6.8-1.4.5-1.8 0-1.3-.5-.5-.9m0-28.4l0 28.4m5.6-28.3l0 28.4"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M242.6 89.6l.9-1 1.8-.7 2.2-.1 2 .4 1.4.9.2 1.1 0 2.6-.8 1-1.8.7-2.2.1-2.1-.4-1.3-.9-.3-1.1z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M248.5 91.9l1.8-.7.8-1 0 2.6-.8 1-1.8.7z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M248.5 94.5l-2.2.1 0-2.6 2.2-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M246.3 94.6l-2.1-.4 0-2.6 2.1.4z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M242.6 92.2l0-2.6.3 1.1 1.3.9 0 2.6-1.3-.9z" />
      <path
        className="laper2-empty-drawing-top"
        d="M250.3 91.2l-1.8.7-2.2.1-2.1-.4-1.3-.9-.3-1.1.9-1 1.8-.7 2.2-.1 2 .4 1.4.9.2 1.1z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M251.1 90.2l-.8 1-1.8.7-2.2.1-2.1-.4-1.3-.9-.3-1.1"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M242.6 89.6l.9-1 1.8-.7 2.2-.1 2 .4 1.4.9.2 1.1m0 2.6l-.8 1-1.8.7-2.2.1-2.1-.4-1.3-.9-.3-1.1m0-2.6l0 2.6m8.5-2l0 2.6"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M192.2 152.9l.8-1 1.8-.7 2.2-.1 2 .4 1.4.9.2 1.1 0 2.6-.8 1-1.8.7-2.2.1-2-.4-1.4-.9-.2-1.1z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M198 155.2l1.8-.7.8-1 0 2.6-.8 1-1.8.7z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M198 157.8l-2.2.1 0-2.6 2.2-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M195.8 157.9l-2-.4 0-2.6 2 .4z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M192.2 155.5l0-2.6.2 1.1 1.4.9 0 2.6-1.4-.9z" />
      <path
        className="laper2-empty-drawing-top"
        d="M199.8 154.5l-1.8.7-2.2.1-2-.4-1.4-.9-.2-1.1.8-1 1.8-.7 2.2-.1 2 .4 1.4.9.2 1.1z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M200.6 153.5l-.8 1-1.8.7-2.2.1-2-.4-1.4-.9-.2-1.1"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M192.2 152.9l.8-1 1.8-.7 2.2-.1 2 .4 1.4.9.2 1.1m0 2.6l-.8 1-1.8.7-2.2.1-2-.4-1.4-.9-.2-1.1m0-2.6l0 2.6m8.4-2l0 2.6"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M193.6 124.7l.6-.8 1.4-.5 1.8.1 1.3.5.5.8 0 28.4-.6.9-1.4.4-1.8 0-1.3-.5-.5-.9z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M197.2 126.1l1.4-.4.6-.9 0 28.4-.6.9-1.4.4z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M197.2 154.5l-1.8 0 0-28.4 1.8 0z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M193.6 153.1l0-28.4.5.9 1.3.5 0 28.4-1.3-.5z" />
      <path
        className="laper2-empty-drawing-top"
        d="M198.6 125.7l-1.4.4-1.8 0-1.3-.5-.5-.9.6-.8 1.4-.5 1.8.1 1.3.5.5.8z"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M193.6 124.7l.6-.8 1.4-.5 1.8.1 1.3.5.5.8m0 28.4l-.6.9-1.4.4-1.8 0-1.3-.5-.5-.9m0-28.4l0 28.4m5.6-28.3l0 28.4"
      />
      <path
        className="laper2-empty-drawing-fill"
        d="M192.2 121.9l.8-1 1.8-.7 2.2-.1 2 .4 1.4.9.2 1.1 0 2.6-.8 1-1.8.7-2.2.1-2-.4-1.4-.9-.2-1.1z"
      />
      <path className="laper2-empty-drawing-shade" data-shade="0" d="M198 124.2l1.8-.7.8-1 0 2.6-.8 1-1.8.7z" />
      <path className="laper2-empty-drawing-shade" data-shade="1" d="M198 126.8l-2.2.1 0-2.6 2.2-.1z" />
      <path className="laper2-empty-drawing-shade" data-shade="2" d="M195.8 126.9l-2-.4 0-2.6 2 .4z" />
      <path className="laper2-empty-drawing-shade" data-shade="3" d="M192.2 124.5l0-2.6.2 1.1 1.4.9 0 2.6-1.4-.9z" />
      <path
        className="laper2-empty-drawing-top"
        d="M199.8 123.5l-1.8.7-2.2.1-2-.4-1.4-.9-.2-1.1.8-1 1.8-.7 2.2-.1 2 .4 1.4.9.2 1.1z"
      />
      <path
        className="laper2-empty-drawing-line"
        data-tone="faint"
        d="M200.6 122.5l-.8 1-1.8.7-2.2.1-2-.4-1.4-.9-.2-1.1"
      />
      <path
        className="laper2-empty-drawing-line laper2-empty-drawing-edge"
        data-tone="mid"
        d="M192.2 121.9l.8-1 1.8-.7 2.2-.1 2 .4 1.4.9.2 1.1m0 2.6l-.8 1-1.8.7-2.2.1-2-.4-1.4-.9-.2-1.1m0-2.6l0 2.6m8.4-2l0 2.6"
      />
      <g className="laper2-empty-drawing-tray">
        <g data-lit="">
          <path
            className="laper2-empty-drawing-fill"
            d="M131.9 46.1l.5-.5 4.6-2.9.9-.4 1.2 0 1 .2 3.8 1.5.7.4.2.6 0 1.9-.5.6-4.6 2.9-.9.4-1.1 0-1.1-.2-3.8-1.5-.7-.4-.2-.6z"
          />
          <path
            className="laper2-empty-drawing-shade"
            data-shade="0"
            d="M139.7 50.4l-.9.4 0-2 .9-.3 4.6-3 .5-.5 0 1.9-.5.6z"
          />
          <path className="laper2-empty-drawing-shade" data-shade="1" d="M138.8 50.8l-1.1 0 0-1.9 1.1-.1z" />
          <path className="laper2-empty-drawing-shade" data-shade="2" d="M137.7 50.8l-1.1-.2 0-1.9 1.1.2z" />
          <path
            className="laper2-empty-drawing-shade"
            data-shade="3"
            d="M132.1 48.7l-.2-.6 0-2 .2.6.7.5 3.8 1.5 0 1.9-3.8-1.5z"
          />
          <path
            className="laper2-empty-drawing-top"
            d="M143.9 44l.7.4.2.6-.5.5-4.6 3-.9.3-1.1.1-1.1-.2-3.8-1.5-.7-.5-.2-.6.5-.5 4.6-2.9.9-.4 1.2 0 1 .2z"
          />
          <path
            className="laper2-empty-drawing-line"
            data-tone="faint"
            d="M144.8 45l-.5.5-4.6 3-.9.3-1.1.1-1.1-.2-3.8-1.5-.7-.5-.2-.6"
          />
          <path
            className="laper2-empty-drawing-line laper2-empty-drawing-edge"
            data-tone="mid"
            d="M131.9 46.1l.5-.5 4.6-2.9.9-.4 1.2 0 1 .2 3.8 1.5.7.4.2.6m0 1.9l-.5.6-4.6 2.9-.9.4-1.1 0-1.1-.2-3.8-1.5-.7-.4-.2-.6m12.9-3.1l0 1.9m-12.9-.8l0 2"
          />
        </g>
        <g data-lit="">
          <path
            className="laper2-empty-drawing-fill"
            d="M81.5 78.4l.4-.5 4.6-2.9.9-.4 1.2 0 1 .2 3.9 1.5.7.4.1.6 0 1.9-.5.6-4.5 2.9-1 .4-1.1 0-1.1-.2-3.8-1.5-.7-.4z"
          />
          <path
            className="laper2-empty-drawing-shade"
            data-shade="0"
            d="M89.3 82.7l-1 .4 0-2 1-.3 4.5-3 .5-.5 0 1.9-.5.6z"
          />
          <path className="laper2-empty-drawing-shade" data-shade="1" d="M88.3 83.1l-1.1 0 0-1.9 1.1-.1z" />
          <path className="laper2-empty-drawing-shade" data-shade="2" d="M87.2 83.1l-1.1-.2 0-1.9 1.1.2z" />
          <path
            className="laper2-empty-drawing-shade"
            data-shade="3"
            d="M81.6 81l-.1-2.6.1.6.7.5 3.8 1.5 0 1.9-3.8-1.5z"
          />
          <path
            className="laper2-empty-drawing-top"
            d="M93.5 76.3l.7.4.1.6-.5.5-4.5 3-1 .3-1.1.1-1.1-.2-3.8-1.5-.7-.5-.1-.6.4-.5 4.6-2.9.9-.4 1.2 0 1 .2z"
          />
          <path
            className="laper2-empty-drawing-line"
            data-tone="faint"
            d="M94.3 77.3l-.5.5-4.5 3-1 .3-1.1.1-1.1-.2-3.8-1.5-.7-.5-.1-.6"
          />
          <path
            className="laper2-empty-drawing-line laper2-empty-drawing-edge"
            data-tone="mid"
            d="M81.5 78.4l.4-.5 4.6-2.9.9-.4 1.2 0 1 .2 3.9 1.5.7.4.1.6m0 1.9l-.5.6-4.5 2.9-1 .4-1.1 0-1.1-.2-3.8-1.5-.7-.4-.1-.6m12.8-3.1l0 1.9m-12.8-.8l0 2"
          />
        </g>
        <g data-lit="">
          <path
            className="laper2-empty-drawing-fill"
            d="M86.3 82.6l.1-.6.5-.5 58.3-37.3.9-.4 2.2-.1 1.1.3 98.1 38.3.7.4.4.6 0 1.9-.1.6-.5.5-58.3 37.3-.9.4-1.1.2-2.2-.3-98.1-38.3-.7-.5-.4-.5z"
          />
          <path
            className="laper2-empty-drawing-shade"
            data-shade="0"
            d="M248 86.3l-58.3 37.3-.9.4 0-1.9.9-.4 58.3-37.3.5-.5.1-.6-.1 2.5z"
          />
          <path className="laper2-empty-drawing-shade" data-shade="1" d="M188.8 124l-1.1.2 0-2 1.1-.1z" />
          <path className="laper2-empty-drawing-shade" data-shade="2" d="M185.5 123.9l0-2 1.1.3 1.1 0 0 2z" />
          <path
            className="laper2-empty-drawing-shade"
            data-shade="3"
            d="M185.5 123.9l-98.1-38.3-.7-.5-.4-.5 0-2 .4.6.7.4 98.1 38.3z"
          />
          <path
            className="laper2-empty-drawing-top"
            d="M247.5 82.3l.7.4.4.6-.1.6-.5.5-58.3 37.3-.9.4-1.1.1-1.1 0-1.1-.3-98.1-38.3-.7-.4-.4-.6.1-.6.5-.5 58.3-37.3.9-.4 1.1-.1 1.1 0 1.1.3z"
          />
          <path
            className="laper2-empty-drawing-line"
            data-tone="faint"
            d="M248.6 83.3l-.1.6-.5.5-58.3 37.3-.9.4-2.2.1-1.1-.3-98.1-38.3-.7-.4-.4-.6"
          />
          <path
            className="laper2-empty-drawing-line"
            data-tone="faint"
            d="M248.6 83.3l-1.2.9-58.2 37.2-1.6.5-1.7-.3-99.6-39"
          />
          <path
            className="laper2-empty-drawing-line laper2-empty-drawing-edge"
            data-tone="mid"
            d="M86.3 82.6l.1-.6.5-.5 58.3-37.3.9-.4 2.2-.1 1.1.3 98.1 38.3.7.4.4.6m0 1.9l-.1.6-.5.5-58.3 37.3-.9.4-1.1.2-2.2-.3-98.1-38.3-.7-.5-.4-.5m162.3-1.3l0 1.9m-162.3-2.6l0 2"
          />
        </g>
        <g className="laper2-empty-drawing-dots" data-tone="lo">
          <circle cx="149.5" cy="50.5" r="0.55" />
          <circle cx="142.4" cy="55.1" r="0.55" />
          <circle cx="135.3" cy="59.6" r="0.55" />
          <circle cx="128.2" cy="64.2" r="0.55" />
          <circle cx="121.1" cy="68.7" r="0.55" />
          <circle cx="114" cy="73.3" r="0.55" />
          <circle cx="106.9" cy="77.8" r="0.55" />
          <circle cx="99.7" cy="82.4" r="0.55" />
          <circle cx="158.1" cy="53.9" r="0.55" />
          <circle cx="150.9" cy="58.4" r="0.55" />
          <circle cx="143.8" cy="63" r="0.55" />
          <circle cx="136.7" cy="67.5" r="0.55" />
          <circle cx="129.6" cy="72.1" r="0.55" />
          <circle cx="122.5" cy="76.6" r="0.55" />
          <circle cx="115.4" cy="81.2" r="0.55" />
          <circle cx="108.3" cy="85.7" r="0.55" />
          <circle cx="166.6" cy="57.2" r="0.55" />
          <circle cx="159.5" cy="61.7" r="0.55" />
          <circle cx="152.3" cy="66.3" r="0.55" />
          <circle cx="145.2" cy="70.8" r="0.55" />
          <circle cx="138.1" cy="75.4" r="0.55" />
          <circle cx="131" cy="79.9" r="0.55" />
          <circle cx="123.9" cy="84.5" r="0.55" />
          <circle cx="116.8" cy="89" r="0.55" />
          <circle cx="175.1" cy="60.5" r="0.55" />
          <circle cx="168" cy="65.1" r="0.55" />
          <circle cx="160.9" cy="69.6" r="0.55" />
          <circle cx="153.8" cy="74.2" r="0.55" />
          <circle cx="146.6" cy="78.7" r="0.55" />
          <circle cx="139.5" cy="83.3" r="0.55" />
          <circle cx="132.4" cy="87.8" r="0.55" />
          <circle cx="125.3" cy="92.4" r="0.55" />
          <circle cx="183.6" cy="63.8" r="0.55" />
          <circle cx="176.5" cy="68.4" r="0.55" />
          <circle cx="169.4" cy="72.9" r="0.55" />
          <circle cx="162.3" cy="77.5" r="0.55" />
          <circle cx="155.2" cy="82" r="0.55" />
          <circle cx="148" cy="86.6" r="0.55" />
          <circle cx="140.9" cy="91.2" r="0.55" />
          <circle cx="133.8" cy="95.7" r="0.55" />
          <circle cx="192.1" cy="67.2" r="0.55" />
          <circle cx="185" cy="71.7" r="0.55" />
          <circle cx="177.9" cy="76.3" r="0.55" />
          <circle cx="170.8" cy="80.8" r="0.55" />
          <circle cx="163.7" cy="85.4" r="0.55" />
          <circle cx="156.6" cy="89.9" r="0.55" />
          <circle cx="149.4" cy="94.5" r="0.55" />
          <circle cx="142.3" cy="99" r="0.55" />
          <circle cx="200.6" cy="70.5" r="0.55" />
          <circle cx="193.5" cy="75" r="0.55" />
          <circle cx="186.4" cy="79.6" r="0.55" />
          <circle cx="179.3" cy="84.1" r="0.55" />
          <circle cx="172.2" cy="88.7" r="0.55" />
          <circle cx="165.1" cy="93.3" r="0.55" />
          <circle cx="158" cy="97.8" r="0.55" />
          <circle cx="150.8" cy="102.4" r="0.55" />
          <circle cx="209.2" cy="73.8" r="0.55" />
          <circle cx="202" cy="78.4" r="0.55" />
          <circle cx="194.9" cy="82.9" r="0.55" />
          <circle cx="187.8" cy="87.5" r="0.55" />
          <circle cx="180.7" cy="92" r="0.55" />
          <circle cx="173.6" cy="96.6" r="0.55" />
          <circle cx="166.5" cy="101.1" r="0.55" />
          <circle cx="159.4" cy="105.7" r="0.55" />
          <circle cx="217.7" cy="77.1" r="0.55" />
          <circle cx="210.6" cy="81.7" r="0.55" />
          <circle cx="203.4" cy="86.3" r="0.55" />
          <circle cx="196.3" cy="90.8" r="0.55" />
          <circle cx="189.2" cy="95.4" r="0.55" />
          <circle cx="182.1" cy="99.9" r="0.55" />
          <circle cx="175" cy="104.5" r="0.55" />
          <circle cx="167.9" cy="109" r="0.55" />
          <circle cx="226.2" cy="80.5" r="0.55" />
          <circle cx="219.1" cy="85" r="0.55" />
          <circle cx="212" cy="89.6" r="0.55" />
          <circle cx="204.9" cy="94.1" r="0.55" />
          <circle cx="197.7" cy="98.7" r="0.55" />
          <circle cx="190.6" cy="103.2" r="0.55" />
          <circle cx="183.5" cy="107.8" r="0.55" />
          <circle cx="176.4" cy="112.3" r="0.55" />
          <circle cx="234.7" cy="83.8" r="0.55" />
          <circle cx="227.6" cy="88.4" r="0.55" />
          <circle cx="220.5" cy="92.9" r="0.55" />
          <circle cx="213.4" cy="97.5" r="0.55" />
          <circle cx="206.3" cy="102" r="0.55" />
          <circle cx="199.1" cy="106.6" r="0.55" />
          <circle cx="192" cy="111.1" r="0.55" />
          <circle cx="184.9" cy="115.7" r="0.55" />
        </g>
        <g data-lit="">
          <path
            className="laper2-empty-drawing-fill"
            d="M240.6 88.6l.5-.5 4.6-3 .9-.3 1.1-.1 1.1.2 3.8 1.5.7.5.1.6 0 1.9-.4.5-4.6 3-.9.3-1.2.1-1-.2-3.8-1.5-.7-.5-.2-.6z"
          />
          <path
            className="laper2-empty-drawing-shade"
            data-shade="0"
            d="M248.4 92.9l-.9.3 0-1.9.9-.4 4.6-2.9.4-.5 0 1.9-.4.5z"
          />
          <path className="laper2-empty-drawing-shade" data-shade="1" d="M247.5 93.2l-1.2.1 0-2 1.2 0z" />
          <path className="laper2-empty-drawing-shade" data-shade="2" d="M246.3 93.3l-1-.2 0-2 1 .2z" />
          <path
            className="laper2-empty-drawing-shade"
            data-shade="3"
            d="M240.8 91.1l-.2-.6 0-1.9.2.6.7.4 3.8 1.5 0 2-3.8-1.5z"
          />
          <path
            className="laper2-empty-drawing-top"
            d="M252.6 86.4l.7.5.1.6-.4.5-4.6 2.9-.9.4-1.2 0-1-.2-3.8-1.5-.7-.4-.2-.6.5-.5 4.6-3 .9-.3 1.1-.1 1.1.2z"
          />
          <path
            className="laper2-empty-drawing-line"
            data-tone="faint"
            d="M253.4 87.5l-.4.5-4.6 2.9-.9.4-1.2 0-1-.2-3.8-1.5-.7-.4-.2-.6"
          />
          <path
            className="laper2-empty-drawing-line laper2-empty-drawing-edge"
            data-tone="mid"
            d="M240.6 88.6l.5-.5 4.6-3 .9-.3 1.1-.1 1.1.2 3.8 1.5.7.5.1.6m0 1.9l-.4.5-4.6 3-.9.3-1.2.1-1-.2-3.8-1.5-.7-.5-.2-.6m12.8-3l0 1.9m-12.8-.8l0 1.9"
          />
        </g>
        <g data-lit="">
          <path
            className="laper2-empty-drawing-fill"
            d="M190.1 120.9l.5-.5 4.6-3 .9-.3 1.1-.1 1.1.2 3.8 1.5.7.5.2.6 0 1.9-.5.5-4.6 3-.9.3-1.1.1-1.1-.2-3.8-1.5-.7-.5-.2-.6z"
          />
          <path
            className="laper2-empty-drawing-shade"
            data-shade="0"
            d="M197.9 125.2l-.9.3 0-1.9.9-.4 4.6-2.9.5-.5 0 1.9-.5.5z"
          />
          <path className="laper2-empty-drawing-shade" data-shade="1" d="M197 125.5l-1.1.1 0-2 1.1 0z" />
          <path className="laper2-empty-drawing-shade" data-shade="2" d="M195.9 125.6l-1.1-.2 0-2 1.1.2z" />
          <path
            className="laper2-empty-drawing-shade"
            data-shade="3"
            d="M190.3 123.4l-.2-.6 0-1.9.2.6.7.4 3.8 1.5 0 2-3.8-1.5z"
          />
          <path
            className="laper2-empty-drawing-top"
            d="M202.1 118.7l.7.5.2.6-.5.5-4.6 2.9-.9.4-1.1 0-1.1-.2-3.8-1.5-.7-.4-.2-.6.5-.5 4.6-3 .9-.3 1.1-.1 1.1.2z"
          />
          <path
            className="laper2-empty-drawing-line"
            data-tone="faint"
            d="M203 119.8l-.5.5-4.6 2.9-.9.4-1.1 0-1.1-.2-3.8-1.5-.7-.4-.2-.6"
          />
          <path
            className="laper2-empty-drawing-line laper2-empty-drawing-edge"
            data-tone="mid"
            d="M190.1 120.9l.5-.5 4.6-3 .9-.3 1.1-.1 1.1.2 3.8 1.5.7.5.2.6m0 1.9l-.5.5-4.6 3-.9.3-1.1.1-1.1-.2-3.8-1.5-.7-.5-.2-.6m12.9-3l0 1.9m-12.9-.8l0 1.9"
          />
        </g>
        <g data-lit="">
          <path
            className="laper2-empty-drawing-fill"
            d="M145.9 29.4l.1-.2.7-.5.4-.1.4.1 101.9 39.8.2.2 0 14.5-.1.2-.7.5-.4.1-.4-.1-101.9-39.8-.2-.2z"
          />
          <path className="laper2-empty-drawing-shade" data-shade="0" d="M248.8 83.9l0-14.6.7-.4.1-.2 0 14.5-.1.2z" />
          <path className="laper2-empty-drawing-shade" data-shade="1" d="M248.8 83.9l-.4.1 0-14.6.4-.1z" />
          <path className="laper2-empty-drawing-shade" data-shade="2" d="M248.4 84l-.4-.1 0-14.5.4 0z" />
          <path
            className="laper2-empty-drawing-shade"
            data-shade="3"
            d="M145.9 43.9l0-14.5.2.2 101.9 39.8 0 14.5-101.9-39.8z"
          />
          <path
            className="laper2-empty-drawing-top"
            d="M249.4 68.5l.2.2-.1.2-.7.4-.8.1-101.9-39.8-.2-.2.1-.2.7-.5.4-.1.4.1z"
          />
          <path
            className="laper2-empty-drawing-line"
            data-tone="faint"
            d="M249.6 68.7l-.1.2-.7.4-.8.1-101.9-39.8-.2-.2"
          />
          <path
            className="laper2-empty-drawing-line"
            data-tone="faint"
            d="M249.6 68.7l-.6.1-.6.3 0 .1-101.9-39.8-.6 0"
          />
          <path
            className="laper2-empty-drawing-line laper2-empty-drawing-edge"
            data-tone="mid"
            d="M145.9 29.4l.1-.2.7-.5.4-.1.4.1 101.9 39.8.2.2m0 14.5l-.1.2-.7.5-.4.1-.4-.1-101.9-39.8-.2-.2m103.7 24.8l0 14.5m-103.7-53.8l0 14.5"
          />
        </g>
        <g className="laper2-empty-drawing-dots" data-tone="lo">
          <circle cx="154.5" cy="42.2" r="0.55" />
          <circle cx="154.5" cy="37.4" r="0.55" />
          <circle cx="163" cy="45.5" r="0.55" />
          <circle cx="163" cy="40.7" r="0.55" />
          <circle cx="171.5" cy="48.9" r="0.55" />
          <circle cx="171.5" cy="44" r="0.55" />
          <circle cx="180" cy="52.2" r="0.55" />
          <circle cx="180" cy="47.3" r="0.55" />
          <circle cx="188.5" cy="55.5" r="0.55" />
          <circle cx="188.5" cy="50.7" r="0.55" />
          <circle cx="197.1" cy="58.8" r="0.55" />
          <circle cx="197.1" cy="54" r="0.55" />
          <circle cx="205.6" cy="62.2" r="0.55" />
          <circle cx="205.6" cy="57.3" r="0.55" />
          <circle cx="214.1" cy="65.5" r="0.55" />
          <circle cx="214.1" cy="60.7" r="0.55" />
          <circle cx="222.6" cy="68.8" r="0.55" />
          <circle cx="222.6" cy="64" r="0.55" />
          <circle cx="231.1" cy="72.2" r="0.55" />
          <circle cx="231.1" cy="67.3" r="0.55" />
          <circle cx="239.6" cy="75.5" r="0.55" />
          <circle cx="239.6" cy="70.6" r="0.55" />
        </g>
        <g data-lit="">
          <path className="laper2-empty-drawing-fill" d="M85.1 76.9l4.6-4.4 56-43.1 1.7.7 0 14.5-60.6 38.8-1.7-.7z" />
          <path
            className="laper2-empty-drawing-shade"
            data-shade="0"
            d="M147.4 44.6l-60.6 38.8 0-5.8 4.6-4.4 56-43.1z"
          />
          <path className="laper2-empty-drawing-shade" data-shade="2" d="M85.1 82.7l0-5.8 1.7.7 0 5.8z" />
          <path className="laper2-empty-drawing-top" d="M85.1 76.9l4.6-4.4 56-43.1 1.7.7-56 43.1-4.6 4.4z" />
          <path
            className="laper2-empty-drawing-line"
            data-tone="faint"
            d="M86.8 83.4l0-5.8m-1.7-.7l1.7.7m0 0l4.6-4.4m0 0l56-43.1"
          />
          <path
            className="laper2-empty-drawing-line laper2-empty-drawing-edge"
            data-tone="mid"
            d="M85.1 76.9l4.6-4.4 56-43.1 1.7.7 0 14.5-60.6 38.8-1.7-.7z"
          />
        </g>
        <g data-lit="">
          <path className="laper2-empty-drawing-fill" d="M186.1 116.4l4.6-4.4 56-43.1 1.8.7 0 14.5-60.6 38.8-1.8-.7z" />
          <path
            className="laper2-empty-drawing-shade"
            data-shade="0"
            d="M248.5 84.1l-60.6 38.8 0-5.9 4.6-4.3 56-43.1z"
          />
          <path className="laper2-empty-drawing-shade" data-shade="2" d="M186.1 122.2l0-5.8 1.8.6 0 5.9z" />
          <path className="laper2-empty-drawing-top" d="M186.1 116.4l4.6-4.4 56-43.1 1.8.7-56 43.1-4.6 4.3z" />
          <path
            className="laper2-empty-drawing-line"
            data-tone="faint"
            d="M187.9 122.9l0-5.9m-1.8-.6l1.8.6m0 0l4.6-4.3m0 0l56-43.1"
          />
          <path
            className="laper2-empty-drawing-line laper2-empty-drawing-edge"
            data-tone="mid"
            d="M186.1 116.4l4.6-4.4 56-43.1 1.8.7 0 14.5-60.6 38.8-1.8-.7z"
          />
        </g>
        <path className="laper2-empty-drawing-top" d="M232.7 91.7l-18.4 11.7 0-6.1 18.4-14z" />
        <path className="laper2-empty-drawing-line" data-tone="mid" d="M232.7 91.7l-18.4 11.7 0-6.1 18.4-14z" />
        <path className="laper2-empty-drawing-line" data-tone="lo" d="M230.4 90.2l-12.6 8.1m12.6-10.2l-8 5.2" />
        <g className="laper2-empty-drawing-dots" data-tone="mid">
          <circle cx="234.5" cy="86.6" r="0.45" />
          <circle cx="212.5" cy="101.4" r="0.45" />
        </g>
        <g data-lit="">
          <path
            className="laper2-empty-drawing-fill"
            d="M87 77.6l.1-.2.9-.6.5 0 34.7 13.5.1.2 0 5.8-1.2.8-.3-.1-34.7-13.5-.1-.1z"
          />
          <path className="laper2-empty-drawing-shade" data-shade="0" d="M122.3 97l0-5.8 1-.7 0 5.8z" />
          <path className="laper2-empty-drawing-shade" data-shade="1" d="M122.3 97l-.2.1 0-5.8.2-.1z" />
          <path className="laper2-empty-drawing-shade" data-shade="2" d="M122.1 97.1l-.3-.1 0-5.8.3.1z" />
          <path className="laper2-empty-drawing-shade" data-shade="3" d="M121.8 97l-34.7-13.5-.1-.1 0-5.8 34.8 13.6z" />
          <path className="laper2-empty-drawing-top" d="M123.2 90.3l.1.2-1 .7-.2.1-.3-.1-34.8-13.6.1-.2.9-.6.5 0z" />
          <path className="laper2-empty-drawing-line" data-tone="faint" d="M123.3 90.5l-1.2.8-.3-.1-34.8-13.6" />
          <path className="laper2-empty-drawing-line" data-tone="faint" d="M123.3 90.5l-.6 0-.7.5-34.4-13.5-.6.1" />
          <path
            className="laper2-empty-drawing-line laper2-empty-drawing-edge"
            data-tone="mid"
            d="M87 77.6l.1-.2.9-.6.5 0 34.7 13.5.1.2m0 5.8l-1.2.8-.3-.1-34.8-13.6m36.3 7.1l0 5.8m-36.3-18.7l0 5.8"
          />
        </g>
        <g data-lit="">
          <path
            className="laper2-empty-drawing-fill"
            d="M122.2 95.2l1-.7.3-.1.3.1 28.2 11 .1.1 0 1.9-.1.2-.9.5-.5.1-28.2-11-.2-.2z"
          />
          <path className="laper2-empty-drawing-shade" data-shade="0" d="M151.1 108.2l0-1.9 1-.7 0 1.9-.1.2z" />
          <path className="laper2-empty-drawing-shade" data-shade="1" d="M151.1 108.2l-.2.1 0-1.9.2-.1z" />
          <path className="laper2-empty-drawing-shade" data-shade="2" d="M150.9 108.3l-.3 0 0-2 .3.1z" />
          <path className="laper2-empty-drawing-shade" data-shade="3" d="M122.2 97.1l0-1.9 28.4 11.1 0 2-28.2-11z" />
          <path
            className="laper2-empty-drawing-top"
            d="M152 105.5l.1.1-.1.1-.9.6-.2.1-.3-.1-28.4-11.1 1-.7.3-.1.3.1z"
          />
          <path className="laper2-empty-drawing-line" data-tone="faint" d="M152.1 105.6l-1.2.8-.3-.1-28.4-11.1" />
          <path
            className="laper2-empty-drawing-line laper2-empty-drawing-edge"
            data-tone="mid"
            d="M122.2 95.2l1-.7.3-.1.3.1 28.3 11.1m0 1.9l-.1.2-.9.5-.5.1-28.2-11-.2-.2m29.9 8.5l0 1.9m-29.9-12.3l0 1.9"
          />
        </g>
        <g data-lit="">
          <path
            className="laper2-empty-drawing-fill"
            d="M151 102.6l.1-.2.9-.5.5-.1 34.7 13.6.1.1 0 5.9-1.2.7-.3-.1-34.8-13.6z"
          />
          <path className="laper2-empty-drawing-shade" data-shade="0" d="M187.3 121.3l0 .1-1 .6 0-5.8 1-.6 0-.1z" />
          <path className="laper2-empty-drawing-shade" data-shade="1" d="M186.3 122l-.2.1 0-5.8.2-.1z" />
          <path className="laper2-empty-drawing-shade" data-shade="2" d="M186.1 122.1l-.3-.1 0-5.8.3.1z" />
          <path className="laper2-empty-drawing-shade" data-shade="3" d="M151 108.4l0-5.8 34.8 13.6 0 5.8z" />
          <path className="laper2-empty-drawing-top" d="M187.2 115.4l.1.2-1 .6-.2.1-.3-.1-34.8-13.6.1-.2.9-.5.5-.1z" />
          <path className="laper2-empty-drawing-line" data-tone="faint" d="M187.3 115.5l0 .1-1.2.7-.3-.1-34.8-13.6" />
          <path className="laper2-empty-drawing-line" data-tone="faint" d="M187.3 115.5l-.5 0-.8.5-34.4-13.5-.6.1" />
          <path
            className="laper2-empty-drawing-line laper2-empty-drawing-edge"
            data-tone="mid"
            d="M151 102.6l.1-.2.9-.5.5-.1 34.8 13.7m0 5.8l0 .1-1.2.7-.3-.1-34.8-13.6m36.3 7.1l0 5.8m-36.3-18.7l0 5.8"
          />
        </g>
      </g>
    </svg>
  )
}
