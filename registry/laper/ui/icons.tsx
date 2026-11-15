// Laper's icons (Central Icons, by their names), copied 1:1 from its bundle: a 24px grid,
// stroke 2, round caps and joins, drawn in the current text colour. Each names its Laper
// source. Pause and copy have no counterpart in Laper's set, so they are drawn in its style.
// The size is the call site's: Laper draws 18 in the sidebar, 16 in buttons, 14 beside a label.

function Icon({ className = 'size-4', children }: { className?: string; children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  )
}

type IconProps = { className?: string }

/** Two arrows passing each other: the scheduler moving traffic between subscriptions. Laper: swap-arrow-horizontal. */
export function SchedulerIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6.887 12a20.2 20.2 0 0 0-3.747 3.604A.63.63 0 0 0 3 16m3.887 4a20.2 20.2 0 0 1-3.747-3.604A.63.63 0 0 1 3 16m0 0h14m.113-12a20.2 20.2 0 0 1 3.747 3.604c.093.116.14.256.14.396m-3.887 4a20.2 20.2 0 0 0 3.747-3.604A.63.63 0 0 0 21 8m0 0H7" />
    </Icon>
  )
}

/** Bars of a chart: the usage page (Laper's writing stats). Laper: barchart-default. */
export function UsageIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M9 21v-6c0-.932 0-1.398-.152-1.765a2 2 0 0 0-1.083-1.083C7.398 12 6.932 12 6 12s-1.398 0-1.765.152a2 2 0 0 0-1.083 1.083C3 13.602 3 14.068 3 15v2.8c0 1.12 0 1.68.218 2.108a2 2 0 0 0 .874.874C4.52 21 5.08 21 6.2 21zm0 0h6m-6 0V6c0-.932 0-1.398.152-1.765a2 2 0 0 1 1.083-1.083C10.602 3 11.068 3 12 3s1.398 0 1.765.152a2 2 0 0 1 1.083 1.083C15 4.602 15 5.068 15 6v15m0 0h2.8c1.12 0 1.68 0 2.108-.218a2 2 0 0 0 .874-.874C21 19.48 21 18.92 21 17.8V11c0-.932 0-1.398-.152-1.765a2 2 0 0 0-1.083-1.083C19.398 8 18.932 8 18 8s-1.398 0-1.765.152a2 2 0 0 0-1.083 1.083C15 9.602 15 10.068 15 11z" />
    </Icon>
  )
}

/** Bars of different lengths on an axis, as the quota page's meters are. Laper: graph-chart-gantt. */
export function QuotaIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M21 21H7a4 4 0 0 1-4-4V3m4 4h3m0 5h7m0 5h3" />
    </Icon>
  )
}

/** A screen: where the readings come from, the devices and their subscriptions. Laper: monitor-01. */
export function SourcesIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M17 22H7m5-5v5m-7.6-5h15.2c.84 0 1.26 0 1.581-.163a1.5 1.5 0 0 0 .656-.656c.163-.32.163-.74.163-1.581V4.4c0-.84 0-1.26-.163-1.581a1.5 1.5 0 0 0-.656-.656C20.861 2 20.441 2 19.6 2H4.4c-.84 0-1.26 0-1.581.163a1.5 1.5 0 0 0-.656.656C2 3.139 2 3.559 2 4.4v10.2c0 .84 0 1.26.163 1.581a1.5 1.5 0 0 0 .656.656c.32.163.74.163 1.581.163Z" />
    </Icon>
  )
}

/** A globe: the remote browsers. Laper: globe. */
export function BrowserIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M2.85 12h18.3m-18.3 0A9.15 9.15 0 0 0 12 21.15M2.85 12A9.15 9.15 0 0 1 12 2.85M21.15 12A9.15 9.15 0 0 1 12 21.15M21.15 12A9.15 9.15 0 0 0 12 2.85m0 0A14 14 0 0 1 15.66 12 14 14 0 0 1 12 21.15m0-18.3A14 14 0 0 0 8.34 12 14 14 0 0 0 12 21.15" />
    </Icon>
  )
}

/** Laper: settings-01. */
export function SettingsIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M10.2 4.12c.632-.618.947-.927 1.31-1.043.319-.103.661-.103.98 0 .363.116.678.425 1.31 1.043l.303.297c.273.267.409.4.567.497q.211.128.453.187c.18.044.37.046.752.05l.425.005c.883.009 1.325.013 1.663.188.298.153.54.395.694.693.174.338.178.78.187 1.663l.005.425c.004.382.006.573.05.752q.059.242.187.453c.096.158.23.295.497.567l.297.304c.618.63.927.946 1.043 1.309.103.319.103.661 0 .98-.116.363-.425.678-1.043 1.31l-.297.303c-.267.273-.4.409-.497.567q-.128.211-.187.453c-.044.18-.046.37-.05.752l-.005.425c-.009.883-.013 1.325-.187 1.663-.154.298-.396.54-.694.694-.338.174-.78.178-1.663.187l-.425.005c-.382.004-.573.006-.752.05q-.24.059-.453.187c-.158.096-.294.23-.567.497l-.304.297c-.63.618-.946.927-1.309 1.043a1.6 1.6 0 0 1-.98 0c-.363-.116-.678-.425-1.31-1.043l-.303-.297c-.272-.267-.409-.4-.567-.497a1.6 1.6 0 0 0-.453-.187c-.18-.044-.37-.046-.752-.05l-.425-.005c-.883-.009-1.325-.013-1.663-.187a1.6 1.6 0 0 1-.693-.694c-.175-.338-.18-.78-.188-1.663l-.005-.425c-.004-.382-.006-.573-.05-.752a1.6 1.6 0 0 0-.187-.453c-.096-.158-.23-.294-.497-.567l-.297-.304c-.618-.63-.927-.946-1.043-1.309a1.6 1.6 0 0 1 0-.98c.116-.363.425-.678 1.043-1.31l.297-.303c.267-.272.4-.409.497-.567q.128-.212.187-.453c.044-.18.046-.37.05-.752l.005-.425c.009-.883.013-1.325.188-1.663a1.6 1.6 0 0 1 .693-.693c.338-.175.78-.18 1.663-.188l.425-.005c.382-.004.573-.006.752-.05q.242-.059.453-.187c.158-.096.295-.23.567-.497z" />
      <path d="M10.991 12c0-.552.457-1 1.01-1s1.008.448 1.008 1-.457 1-1.009 1-1.009-.448-1.009-1Z" />
    </Icon>
  )
}

/** Laper: refresh. */
export function RefreshIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M17.5 2.474A15 15 0 0 1 18.548 6.2a.48.48 0 0 1-.297.515l-.181.07M6.5 21.527A15 15 0 0 1 5.45 17.8a.48.48 0 0 1 .297-.515l.182-.07M14.5 7.67a15 15 0 0 0 3.57-.884m0 0a8 8 0 0 0-13.912 6.797m15.75-2.79A8 8 0 0 1 5.93 17.215m3.57-.885a15 15 0 0 0-3.57.884" />
    </Icon>
  )
}

/** Two bars: pause. Laper has none; drawn on its grid. */
export function PauseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M8.5 5v14m7-14v14" />
    </Icon>
  )
}

/** Laper: play-small. */
export function PlayIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M7 11.808c0-2.643 0-3.964.552-4.702a2.77 2.77 0 0 1 2.02-1.102c.918-.065 2.03.649 4.253 2.078l.298.192c1.93 1.24 2.894 1.86 3.227 2.649a2.77 2.77 0 0 1 0 2.155c-.333.788-1.298 1.408-3.227 2.648l-.298.192c-2.223 1.429-3.335 2.143-4.254 2.078a2.77 2.77 0 0 1-2.019-1.102C7 16.156 7 14.834 7 12.192z" />
    </Icon>
  )
}

/** Laper: plus-default. */
export function PlusIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 19v-7m0 0V5m0 7H5m7 0h7" />
    </Icon>
  )
}

/** Laper: log-out-left. */
export function SignOutIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M5.812 9a15 15 0 0 0-2.655 2.556A.7.7 0 0 0 3 12m2.812 3a15 15 0 0 1-2.655-2.556A.7.7 0 0 1 3 12m0 0h13m-5-7.472A6 6 0 0 1 21 9v6a6 6 0 0 1-10 4.472" />
    </Icon>
  )
}

/** Laper: chevron-down. */
export function ChevronDownIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M8 10.14a20.4 20.4 0 0 0 3.702 3.893c.175.141.42.141.596 0A20.4 20.4 0 0 0 16 10.14" />
    </Icon>
  )
}

/** Laper: chevron-left. */
export function ChevronLeftIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M14.125 8.14a20.4 20.4 0 0 0-3.894 3.701.47.47 0 0 0 0 .596 20.4 20.4 0 0 0 3.894 3.702" />
    </Icon>
  )
}

/** Laper: chevron-right. */
export function ChevronRightIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M10 8.14a20.4 20.4 0 0 1 3.894 3.701.47.47 0 0 1 0 .596A20.4 20.4 0 0 1 10 16.139" />
    </Icon>
  )
}

/** Laper: double-chevron-left. */
export function DoubleChevronLeftIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M11 8a20.4 20.4 0 0 0-3.894 3.702.47.47 0 0 0 0 .596A20.4 20.4 0 0 0 11 16m6-8a20.4 20.4 0 0 0-3.894 3.702.47.47 0 0 0 0 .596A20.4 20.4 0 0 0 17 16" />
    </Icon>
  )
}

/** Laper: double-chevron-right. */
export function DoubleChevronRightIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M13 8a20.4 20.4 0 0 1 3.894 3.702.47.47 0 0 1 0 .596A20.4 20.4 0 0 1 13 16M7 8a20.4 20.4 0 0 1 3.894 3.702.47.47 0 0 1 0 .596A20.4 20.4 0 0 1 7 16" />
    </Icon>
  )
}

/** Laper: multiple-cross-cancel-default. */
export function CloseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m6 18 6-6m0 0 6-6m-6 6L6 6m6 6 6 6" />
    </Icon>
  )
}

/** Three bars: the menu a narrow screen keeps its pages in. Laper: burger-menu-three. */
export function MenuIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 12h16M4 18h16M4 6h16" />
    </Icon>
  )
}

/** A warning sign: something went wrong. Laper: alert-triangle. */
export function AlertIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 13V9m0 7.375v.001M10.61 3.284a3.55 3.55 0 0 1 2.78 0c2.651 1.128 8.915 11.138 8.731 13.813a3.63 3.63 0 0 1-1.424 2.645c-2.212 1.677-15.182 1.677-17.394 0a3.63 3.63 0 0 1-1.424-2.645c-.184-2.675 6.08-12.685 8.731-13.813Z" />
    </Icon>
  )
}

/** Laper: check-tick-single. */
export function CheckIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m5.5 12.5 4.517 5.225.4-.701a28.6 28.6 0 0 1 8.7-9.42L20 7" />
    </Icon>
  )
}

/** Two sheets, one over the other: a copy. Laper has none; drawn on its grid. */
export function CopyIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="8" y="8" width="13" height="13" rx="4" />
      <path d="M16 8V7a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v5a4 4 0 0 0 4 4h1" />
    </Icon>
  )
}
