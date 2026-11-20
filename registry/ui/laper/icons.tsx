// The glyphs the primitives draw themselves, and the frame they are drawn in. They are Laper's
// icons (Central Icons, by their names), copied 1:1 from its bundle, and each names its Laper
// source. An app's own icons, for its pages and its actions, are the app's: it draws them in
// `Icon`, so that they sit with these.

/**
 * The frame of an icon, as Laper's are drawn: a 24px grid, stroke 2, round caps and joins, in
 * the current text colour. The size is the call site's: Laper draws 18 in the sidebar, 16 in
 * buttons, 14 beside a label.
 */
export function Icon({
  className = 'size-4',
  children,
}: {
  className?: string | undefined
  children: React.ReactNode
}) {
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

type IconProps = { className?: string | undefined }

/** A magnifying glass: a search. Laper: magnifying-glass. */
export function SearchIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m21 21-6.05-6.05m0 0a7 7 0 1 0-9.9-9.9 7 7 0 0 0 9.9 9.9Z" />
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

/** A column sorted rising. Laper: chevron-big-up. */
export function ChevronBigUpIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6 15a30.6 30.6 0 0 1 5.49-5.817.8.8 0 0 1 1.02 0A30.6 30.6 0 0 1 18 15" />
    </Icon>
  )
}

/** A column sorted falling; the account card's chevron. Laper: chevron-big-down. */
export function ChevronBigDownIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6 9a30.6 30.6 0 0 0 5.49 5.817c.3.244.72.244 1.02 0A30.6 30.6 0 0 0 18 9" />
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

/** A number stepper's step down: the long chevron Laper's NumberStepper draws. */
export function StepDownIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M15 19l-7-7 7-7" />
    </Icon>
  )
}

/** A number stepper's step up: the long chevron Laper's NumberStepper draws. */
export function StepUpIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M9 5l7 7-7 7" />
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

/** Laper: arrow-right. */
export function ArrowRightIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M15.17 6a30.2 30.2 0 0 1 5.62 5.406c.14.174.21.384.21.594m-5.83 6a30.2 30.2 0 0 0 5.62-5.406A.95.95 0 0 0 21 12m0 0H3" />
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

/** A circle with an i in it: news. Laper: information-circle (its chat's info notice). */
export function InfoIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 12v4m0-7.375zM21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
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

/** Two sheets, one over the other: a copy. Laper: copy-default. */
export function CopyIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M16.902 16.902a4 4 0 0 0 .643-.147 5 5 0 0 0 3.21-3.21C21 12.792 21 11.861 21 10s0-2.792-.245-3.545a5 5 0 0 0-3.21-3.21C16.792 3 15.861 3 14 3s-2.792 0-3.545.245a5 5 0 0 0-3.21 3.21 4 4 0 0 0-.147.643m9.804 9.804C17 16.239 17 15.372 17 14c0-1.861 0-2.792-.245-3.545a5 5 0 0 0-3.21-3.21C12.792 7 11.861 7 10 7c-1.373 0-2.24 0-2.902.098m9.804 9.804a4 4 0 0 1-.147.643 5 5 0 0 1-3.21 3.21C12.792 21 11.861 21 10 21s-2.792 0-3.545-.245a5 5 0 0 1-3.21-3.21C3 16.792 3 15.861 3 14s0-2.792.245-3.545a5 5 0 0 1 3.21-3.21c.198-.065.407-.112.643-.147" />
    </Icon>
  )
}

/** A clipboard, its outline shared by the two that follow. */
const CLIPBOARD =
  'M16 4.038V4c0-.465 0-.697-.051-.888a1.5 1.5 0 0 0-1.06-1.06C14.697 2 14.464 2 14 2h-4c-.465 0-.697 0-.888.051a1.5 1.5 0 0 0-1.06 1.06C8 3.304 8 3.536 8 4v.038m8 0c0 .44-.001.665-.051.85a1.5 1.5 0 0 1-1.06 1.06C14.697 6 14.464 6 14 6h-4c-.465 0-.697 0-.888-.051a1.5 1.5 0 0 1-1.06-1.06C8.001 4.702 8 4.477 8 4.038m8 0c.784.047 1.34.155 1.816.397a4 4 0 0 1 1.748 1.748C20 7.04 20 8.16 20 10.4v5.2c0 2.24 0 3.36-.436 4.216a4 4 0 0 1-1.748 1.748C16.96 22 15.84 22 13.6 22h-3.2c-2.24 0-3.36 0-4.216-.436a4 4 0 0 1-1.748-1.748C4 18.96 4 17.84 4 15.6v-5.2c0-2.24 0-3.36.436-4.216a4 4 0 0 1 1.748-1.748c.475-.242 1.032-.35 1.816-.398'

/** A clipboard: a copy, as Laper marks a reply's. Laper: clipboard-default. */
export function ClipboardIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d={CLIPBOARD} />
    </Icon>
  )
}

/** The clipboard with a tick drawn on it: copied. Laper: clipboard-check. */
export function ClipboardCheckIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d={`${CLIPBOARD}m1 9.628 2.341 2.339a15 15 0 0 1 4.558-4.936`} />
    </Icon>
  )
}

/** A cross in a ring: a failure. Laper: multiple-cross-cancel-circle. */
export function CrossCircleIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m9 15 3-3m0 0 3-3m-3 3L9 9m3 3 3 3m-3 6.15a9.15 9.15 0 1 1 0-18.3 9.15 9.15 0 0 1 0 18.3Z" />
    </Icon>
  )
}

/** A calendar's page: a day to choose. Laper: calendar-default. */
export function CalendarIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M8 2v2.128M8 6V4.128M16 2v2.128M16 6V4.128M20.96 10c.04.788.04 1.755.04 3 0 2.796 0 4.194-.457 5.296a6 6 0 0 1-3.247 3.247C16.194 22 14.796 22 12 22s-4.193 0-5.296-.457a6 6 0 0 1-3.247-3.247C3 17.194 3 15.796 3 13c0-1.245 0-2.212.04-3m17.92 0c-.05-.982-.163-1.684-.417-2.296a6 6 0 0 0-3.247-3.247A5 5 0 0 0 16 4.127M20.96 10H3.04m0 0c.05-.982.163-1.684.417-2.296a6 6 0 0 1 3.247-3.247A5 5 0 0 1 8 4.127m0 0C8.941 4 10.172 4 12 4s3.059 0 4 .128" />
    </Icon>
  )
}

/** The calendar's step back a month, drawn as its day picker draws it (lucide's chevron-left). */
export function MonthBackIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m15 18-6-6 6-6" />
    </Icon>
  )
}

/** The calendar's step on a month (lucide's chevron-right). */
export function MonthOnIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m9 18 6-6-6-6" />
    </Icon>
  )
}

/** An eye: what is typed is hidden, and pressing shows it. Laper: eye-on. */
export function EyeIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M21 12c0 2-3.5 7-9 7s-9-5-9-7 3.5-7 9-7 9 5 9 7Z" />
      <path d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
    </Icon>
  )
}

/** An eye struck through: what is typed is shown, and pressing hides it. Laper: eye-off. */
export function EyeOffIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M20.078 9.578c.6.935.922 1.816.922 2.422 0 2-3.5 7-9 7q-.647 0-1.255-.088m6.548-12.205C15.867 5.712 14.076 5 12 5c-5.5 0-9 5-9 7 0 1.245 1.356 3.653 3.707 5.293M17.293 6.707 22 2m-4.707 4.707L14.12 9.88m-7.414 7.414L2 22m4.707-4.707L9.88 14.12m0 0a3 3 0 1 1 4.243-4.243M9.88 14.12l4.24-4.24" />
    </Icon>
  )
}

/** Three bars, 2px thick and 20px long, a quarter of the way apart: the phone bar's menu. Laper: its menu glyph (Pwe). */
export function MenuIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M3 6h18M3 12h18M3 18h18" />
    </Icon>
  )
}

/** A panel with its left column: the sidebar's toggle. Laper: sidebar-default (cw). */
export function SidebarIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M9 20.989C9.577 21 10.236 21 11 21h2c2.8 0 4.2 0 5.27-.545a5 5 0 0 0 2.185-2.185C21 17.2 21 15.8 21 13v-2c0-2.8 0-4.2-.545-5.27a5 5 0 0 0-2.185-2.185C17.2 3 15.8 3 13 3h-2c-.764 0-1.423 0-2 .011M9 20.99c-1.54-.03-2.492-.138-3.27-.534a5 5 0 0 1-2.185-2.185C3 17.2 3 15.8 3 13v-2c0-2.8 0-4.2.545-5.27A5 5 0 0 1 5.73 3.545c.778-.396 1.73-.504 3.27-.534M9 20.99V3.011" />
    </Icon>
  )
}
