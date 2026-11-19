import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { DropZone, DropZoneFile } from './drop-zone'

afterEach(cleanup)

const pdf = new File(['%PDF'], 'weekly-sales.pdf', { type: 'application/pdf' })
const png = new File(['png'], 'cover.png', { type: 'image/png' })
const zip = new File(['zip'], 'archive.zip', { type: 'application/zip' })

const zone = () => screen.getByRole('button', { name: /Click or drag file/ })
const input = (container: HTMLElement) => container.querySelector<HTMLInputElement>('input[type=file]')

/** Files held over the box and let go, as a browser's drag events carry them. */
const drop = (target: HTMLElement, files: File[]) => {
  const dataTransfer = { files, types: ['Files'], dropEffect: 'none' }
  fireEvent.dragEnter(target, { dataTransfer })
  fireEvent.dragOver(target, { dataTransfer })
  fireEvent.drop(target, { dataTransfer })
}

describe('a wren DropZone', () => {
  test('is a button that opens the file chooser, described by what limits the files', async () => {
    const user = userEvent.setup()
    const { container } = render(<DropZone onFiles={() => {}} description="PDF or PNG, up to 10 MB" />)
    const chooser = input(container)
    const click = vi.spyOn(chooser as HTMLInputElement, 'click')
    expect(zone().getAttribute('aria-describedby')).toBe(screen.getByText('PDF or PNG, up to 10 MB').id)
    await user.click(zone())
    expect(click).toHaveBeenCalledOnce()
    await user.keyboard('{Enter}')
    expect(click).toHaveBeenCalledTimes(2)
  })

  test('hands on the files chosen of the kinds it takes, one unless it takes many', async () => {
    const user = userEvent.setup()
    const onFiles = vi.fn()
    const { container, unmount } = render(<DropZone onFiles={onFiles} accept=".pdf,image/*" />)
    await user.upload(input(container) as HTMLInputElement, [pdf, png])
    expect(onFiles).toHaveBeenCalledExactlyOnceWith([pdf])
    unmount()
    onFiles.mockClear()
    const many = render(<DropZone onFiles={onFiles} accept=".pdf,image/*" multiple />)
    await user.upload(input(many.container) as HTMLInputElement, [pdf, png])
    expect(onFiles).toHaveBeenCalledExactlyOnceWith([pdf, png])
  })

  test('takes files dropped on it, leaving out those of another kind, and is marked while they are held over it', () => {
    const onFiles = vi.fn()
    render(<DropZone onFiles={onFiles} accept=".pdf,image/*" multiple />)
    const box = zone()
    fireEvent.dragEnter(box, { dataTransfer: { files: [], types: ['Files'] } })
    expect(box.hasAttribute('data-dragging')).toBe(true)
    fireEvent.dragLeave(box, { dataTransfer: { files: [], types: ['Files'] } })
    expect(box.hasAttribute('data-dragging')).toBe(false)
    drop(box, [zip, png, pdf])
    expect(onFiles).toHaveBeenCalledExactlyOnceWith([png, pdf])
    expect(box.hasAttribute('data-dragging')).toBe(false)
  })

  test('hands on nothing when none of the files is of a kind it takes', () => {
    const onFiles = vi.fn()
    render(<DropZone onFiles={onFiles} accept=".pdf" />)
    drop(zone(), [zip])
    expect(onFiles).not.toHaveBeenCalled()
  })

  test('takes nothing while disabled, said to be unavailable yet still found by Tab', async () => {
    const user = userEvent.setup()
    const onFiles = vi.fn()
    const { container } = render(<DropZone onFiles={onFiles} disabled />)
    const chooser = input(container) as HTMLInputElement
    const click = vi.spyOn(chooser, 'click')
    expect(zone().getAttribute('aria-disabled')).toBe('true')
    await user.tab()
    expect(document.activeElement).toBe(zone())
    await user.click(zone())
    drop(zone(), [pdf])
    expect(click).not.toHaveBeenCalled()
    expect(onFiles).not.toHaveBeenCalled()
    expect(zone().hasAttribute('data-dragging')).toBe(false)
  })

  test('lists the files taken, each with its size, how it stands, and a button named for it that takes it away', async () => {
    const user = userEvent.setup()
    const onRemove = vi.fn()
    render(
      <DropZone onFiles={() => {}}>
        <DropZoneFile name="weekly-sales.pdf" size={2_516_582} status="uploading" progress={0.42} note="42%" />
        <DropZoneFile name="readers.docx" size={48_230} status="done" note="Ready" onRemove={onRemove} />
      </DropZone>,
    )
    const rows = screen.getAllByRole('listitem')
    expect(rows).toHaveLength(2)
    expect(rows[0]?.textContent).toContain('2.4 MB')
    expect(rows[1]?.textContent).toContain('47.1 KB')
    const bar = screen.getByRole('progressbar', { name: 'Uploading weekly-sales.pdf' })
    expect(bar.getAttribute('aria-valuenow')).toBe('0.42')
    await user.click(screen.getByRole('button', { name: 'Remove readers.docx' }))
    expect(onRemove).toHaveBeenCalledOnce()
    expect(screen.queryByRole('button', { name: 'Remove weekly-sales.pdf' })).toBeNull()
  })

  test('draws no list while it has taken no file', () => {
    render(<DropZone onFiles={() => {}}>{[]}</DropZone>)
    expect(screen.queryByRole('list')).toBeNull()
  })
})
