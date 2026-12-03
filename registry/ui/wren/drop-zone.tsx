import { Button as BaseButton } from '@base-ui/react/button'
import { clsx } from 'clsx'
import { Upload, X } from 'lucide-react'
import { useId, useRef, useState } from 'react'

import { hasContent, hasNoChildren } from '../contract/content'
import { useLabels } from '../contract/labels'
import { IconButton } from './icon-button'
import { Progress } from './progress'
import { Truncate } from './truncate'

// A place files are dropped on or chosen from, drawn by styles/wren/components/drop-zone.css: a
// box on the faintest fill edged by a dashed line, an icon, its words and what limits them in
// grey under them, a step deeper in its fill and its line under the pointer and while files are
// held over it. The whole box is a button that opens the file chooser. The files taken so far
// are rows under it, each the file's kind on a folded sheet, its name, its size and how it stands,
// a bar while it is on its way, and a button that takes it away.

/** Whether a file is of a kind `accept` names: an extension (`.pdf`), a family of types (`image/*`) or a type (`application/zip`). */
function accepted(file: File, accept: string | undefined) {
  const kinds = (accept ?? '')
    .split(',')
    .map((kind) => kind.trim().toLowerCase())
    .filter(Boolean)
  if (kinds.length === 0) return true
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()
  return kinds.some((kind) => {
    if (kind.startsWith('.')) return name.endsWith(kind)
    if (kind.endsWith('/*')) return type.startsWith(kind.slice(0, -1))
    return type === kind
  })
}

/** Whether what is dragged over holds files, rather than text or a link. */
const holdsFiles = (event: React.DragEvent) => Array.from(event.dataTransfer.types).includes('Files')

export interface DropZoneProps {
  /** The files dropped or chosen, of the kinds `accept` names: one, unless `multiple`. */
  onFiles: (files: File[]) => void
  /** The kinds of file it takes, as an `<input accept>` names them; one dropped of another kind is left out. */
  accept?: string | undefined
  /** It takes more than one file at once. */
  multiple?: boolean | undefined
  /** It takes no file, said to be unavailable, and is greyed. */
  disabled?: boolean | undefined
  /** What it says: `Labels.dropFiles` unless given. */
  title?: React.ReactNode | undefined
  /** What limits the files, in grey under its words: their kinds, their size. */
  description?: React.ReactNode | undefined
  /** Drawn over its words, which the box sizes: an upload arrow unless given. */
  icon?: React.ReactNode | undefined
  /** The files taken so far: a DropZoneFile to each. */
  children?: React.ReactNode | undefined
  /** Where it sits in a layout (a width, a margin), never how it looks. */
  className?: string | undefined
}

export function DropZone(props: DropZoneProps) {
  const { onFiles, accept, multiple = false, disabled = false, title, description, icon, children, className } = props
  const labels = useLabels()
  const input = useRef<HTMLInputElement>(null)
  const descriptionId = useId()
  // A drag enters and leaves each element inside the box as it crosses it, so the box counts
  // how deep it is to know when it has left the box itself.
  const depth = useRef(0)
  const [dragging, setDragging] = useState(false)

  const take = (list: FileList | null) => {
    const files = Array.from(list ?? []).filter((file) => accepted(file, accept))
    const taken = multiple ? files : files.slice(0, 1)
    if (taken.length > 0) onFiles(taken)
  }

  return (
    <div className={clsx('wren-drop-zone', className)}>
      <BaseButton
        disabled={disabled}
        focusableWhenDisabled
        aria-describedby={hasContent(description) ? descriptionId : undefined}
        data-dragging={dragging || undefined}
        className="wren-drop-zone-area"
        onClick={() => input.current?.click()}
        onDragEnter={(event) => {
          if (disabled || !holdsFiles(event)) return
          event.preventDefault()
          depth.current += 1
          setDragging(true)
        }}
        onDragLeave={(event) => {
          if (disabled || !holdsFiles(event)) return
          depth.current = Math.max(0, depth.current - 1)
          if (depth.current === 0) setDragging(false)
        }}
        onDragOver={(event) => {
          // A drop the box refuses is still caught here, so the browser does not open the file in its place.
          event.preventDefault()
          event.dataTransfer.dropEffect = disabled ? 'none' : 'copy'
        }}
        onDrop={(event) => {
          event.preventDefault()
          depth.current = 0
          setDragging(false)
          if (!disabled) take(event.dataTransfer.files)
        }}
      >
        <span aria-hidden="true" className="wren-drop-zone-icon">
          {icon ?? <Upload />}
        </span>
        <span className="wren-drop-zone-title">{title ?? labels.dropFiles}</span>
        {hasContent(description) && (
          <span id={descriptionId} className="wren-drop-zone-description">
            {description}
          </span>
        )}
      </BaseButton>
      <input
        ref={input}
        type="file"
        hidden
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={(event) => {
          take(event.currentTarget.files)
          // Choosing the same file again must be told again.
          event.currentTarget.value = ''
        }}
      />
      {!hasNoChildren(children) && <ul className="wren-drop-zone-files">{children}</ul>}
    </div>
  )
}

/** How a file taken stands: on its way, there, or turned back. */
export type DropZoneFileStatus = 'uploading' | 'done' | 'error'

export interface DropZoneFileProps {
  /** The file's name, its extension shown on its sheet. */
  name: string
  /** How large it is, in bytes. */
  size: number
  /** How it stands: what `note` is coloured by, and while `uploading`, its bar is shown. */
  status?: DropZoneFileStatus | undefined
  /** How far it has got, between 0 and 1, while `uploading`. */
  progress?: number | undefined
  /** Said after its size: how far it has got, that it is ready, or why it was turned back. */
  note?: React.ReactNode | undefined
  /** What else acts on it, before the button that takes it away. */
  actions?: React.ReactNode | undefined
  /** Takes it away; given, a button named for the file does so. */
  onRemove?: (() => void) | undefined
}

/** The figures a size is written in, and the unit each counts from. */
const UNITS = [
  ['GB', 1024 ** 3],
  ['MB', 1024 ** 2],
  ['KB', 1024],
] as const

/** A size in the largest binary unit that keeps it at one or more, to a tenth, in the reader's figures. */
function fileSize(bytes: number, locale: string) {
  const [unit, base] = UNITS.find(([, from]) => bytes >= from) ?? ['B', 1]
  return `${new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(bytes / base)} ${unit}`
}

/** The extension of a file's name, as its sheet shows it: in capitals, four letters at the most. */
function extension(name: string) {
  const dot = name.lastIndexOf('.')
  return dot > 0 ? name.slice(dot + 1, dot + 5).toUpperCase() : ''
}

/** The colour a sheet is filled with for the kinds of file a reader knows by theirs; any other is blue. */
const KIND_COLOURS: Record<string, string> = {
  CSV: '#43aa55',
  DOC: '#2b56b1',
  DOCX: '#2b56b1',
  PDF: '#de2429',
  PPT: '#c43e1b',
  PPTX: '#c43e1b',
  TXT: '#607180',
  XLS: '#2f6d3f',
  XLSX: '#2f6d3f',
}

/** A sheet with its corner folded, filled in its kind's colour, its extension in white across its foot. */
function FileKind({ name }: { name: string }) {
  const kind = extension(name)
  const sheet = 'M6 2a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6H6z'
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="wren-drop-zone-file-kind">
      <path d={sheet} fill={KIND_COLOURS[kind] ?? '#0072f5'} />
      <path d="M14 2l6 6h-4a2 2 0 01-2-2V2z" fill="#fff" fillOpacity=".5" />
      {kind && (
        <text x="50%" y="70%" textAnchor="middle" fontSize={kind.length > 3 ? 24 / (kind.length + 1) : 6} fill="#fff">
          {kind}
        </text>
      )}
      <path d={sheet} fill="none" className="wren-drop-zone-file-kind-edge" />
    </svg>
  )
}

/** One file taken: a row of a DropZone's list. */
export function DropZoneFile(props: DropZoneFileProps) {
  const { name, size, status, progress, note, actions, onRemove } = props
  const labels = useLabels()
  return (
    <li className="wren-drop-zone-file" data-status={status}>
      <FileKind name={name} />
      <div className="wren-drop-zone-file-info">
        <div className="wren-drop-zone-file-name">
          <Truncate>{name}</Truncate>
        </div>
        <div className="wren-drop-zone-file-meta">
          <span>{fileSize(size, labels.locale)}</span>
          {hasContent(note) && (
            <span className="wren-drop-zone-file-note">
              <Truncate>{note}</Truncate>
            </span>
          )}
        </div>
        {status === 'uploading' && progress !== undefined && (
          <Progress
            aria-label={labels.uploading(name)}
            value={progress}
            max={1}
            className="wren-drop-zone-file-progress"
          />
        )}
      </div>
      {(hasContent(actions) || onRemove) && (
        <div className="wren-drop-zone-file-actions">
          {actions}
          {onRemove && <IconButton label={labels.remove(name)} icon={<X />} size="sm" onClick={onRemove} />}
        </div>
      )}
    </li>
  )
}
