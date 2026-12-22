import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import { frame } from '../../../registry/ui/contract/frame'
import { Case } from '../demo'

export const title = 'Frames'
export const group = 'Layout'

/** The same thing twice: on open ground, then where a frame holds it. */
function Compare(props: { ground: React.ReactNode; framed: React.ReactNode }) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <div className="grid gap-2">
        <p className="text-caption text-ink-2">On open ground</p>
        {props.ground}
      </div>
      <div className="grid gap-2">
        <p className="text-caption text-ink-2">In a frame</p>
        {props.framed}
      </div>
    </div>
  )
}

/** A dialog whose body holds a notice on its own ground and a Section, which keeps its tray and card there. */
function InADialog({ ui }: { ui: Style }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <div className="flex">
        <ui.Button variant="secondary" onClick={() => setOpen(true)}>
          Open the project's settings
        </ui.Button>
      </div>
      <ui.Dialog open={open} onOpenChange={setOpen} title="Project settings">
        <ui.DialogBody>
          <div className="grid gap-4">
            <ui.Alert tone="info" title="Changes are saved as you make them." />
            <ui.Section title="Sharing" description="Who can open the project">
              <ui.Alert tone="warning" title="Anyone with the link can read it." />
              <ui.RowList>
                <ui.Row label="Owner">Mira Lane</ui.Row>
                <ui.Row label="Link">Anyone with it</ui.Row>
              </ui.RowList>
            </ui.Section>
          </div>
        </ui.DialogBody>
        <ui.DialogFooter>
          <ui.Button variant="primary" onClick={() => setOpen(false)}>
            Done
          </ui.Button>
        </ui.DialogFooter>
      </ui.Dialog>
    </>
  )
}

export default function FramesDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case
        title="A notice"
        note="On open ground, its edge; in a frame, a band: its wash and mark kept, its edge let go. Among a card's rows it is one of them, running to the card's sides, rounded only at the card's corners and ruled as they are; in padded content it keeps the padding, rounded concentric with the card."
        layout="wide"
      >
        <Compare
          ground={
            <div className="grid gap-3">
              <ui.Alert tone="warning" title="Your plan renews in 3 days." />
              <ui.Alert tone="danger" title="The last sync failed." description="Edits since 10:42 are only here.">
                <ui.Button>Try again</ui.Button>
              </ui.Alert>
            </div>
          }
          framed={
            <div className="grid gap-6">
              <ui.Section title="Billing">
                <ui.Alert tone="warning" title="Your plan renews in 3 days." />
                <ui.RowList>
                  <ui.Row label="Plan">Team</ui.Row>
                  <ui.Row label="Seats">12</ui.Row>
                </ui.RowList>
                <ui.Alert tone="danger" title="The last sync failed." description="Edits since 10:42 are only here.">
                  <ui.Button>Try again</ui.Button>
                </ui.Alert>
              </ui.Section>
              <ui.Section title="Usage" content="figure">
                <div className="grid gap-4">
                  <ui.Alert tone="info" title="Figures are a day behind." />
                  <ui.Meter aria-label="Storage used" value={62} />
                </div>
              </ui.Section>
            </div>
          }
        />
      </Case>
      <Case
        title="A Section in a Section"
        note="Inside another frame a Section is a titled group: its title and line, a rule, what it holds; no tray and no card. It runs out to the frame's edges, so its title and rows stand as far in as the frame's own, and its last row, at the frame's foot, takes the frame's corners."
        layout="wide"
      >
        <Compare
          ground={
            <ui.Section title="Sessions" description="Where you are signed in">
              <ui.RowList>
                <ui.Row label="This Mac">Now</ui.Row>
                <ui.Row label="iPhone">2 days ago</ui.Row>
              </ui.RowList>
            </ui.Section>
          }
          framed={
            <div className="grid gap-6">
              <ui.Section title="Account" content="figure">
                <ui.Section title="Sessions" description="Where you are signed in">
                  <ui.RowList>
                    <ui.Row label="This Mac">Now</ui.Row>
                    <ui.Row>
                      <ui.RowButton onClick={() => {}}>iPhone, 2 days ago</ui.RowButton>
                    </ui.Row>
                  </ui.RowList>
                </ui.Section>
              </ui.Section>
              <ui.Section title="Account">
                <ui.RowList>
                  <ui.Row label="Email">mira@example.com</ui.Row>
                </ui.RowList>
                <ui.Section title="Sessions" content="table">
                  <ui.Table aria-label="Sessions" head={<ui.TableHead>Device</ui.TableHead>} empty="No sessions">
                    <ui.TableRow>
                      <ui.TableCell>
                        <ui.RowButton onClick={() => {}}>This Mac</ui.RowButton>
                      </ui.TableCell>
                    </ui.TableRow>
                    <ui.TableRow>
                      <ui.TableCell>
                        <ui.RowButton onClick={() => {}}>iPhone</ui.RowButton>
                      </ui.TableCell>
                    </ui.TableRow>
                  </ui.Table>
                </ui.Section>
              </ui.Section>
              <ui.Section title="Account">
                <ui.RowList>
                  <ui.Row label="Email">mira@example.com</ui.Row>
                </ui.RowList>
                <ui.Section title="Sessions" content="figure">
                  <p className="text-caption text-ink-2">Signed in on 2 devices.</p>
                </ui.Section>
              </ui.Section>
            </div>
          }
        />
      </Case>
      <Case
        title="The rows of a card"
        note="Whatever stands directly in a card's rows is one of them, whatever it is: a band, a titled group, a list of rows. The card rules each from the one before it in the line its rows are ruled by, so any two meet on one rule, and none is drawn at the card's ends."
        layout="wide"
      >
        <ui.Section title="Workspace" description="Its plan and who can open it">
          <ui.Alert tone="warning" title="Your plan renews in 3 days." />
          <ui.Alert tone="info" title="Figures are a day behind." />
          <ui.Section title="Members" description="Who can open the workspace">
            <ui.RowList>
              <ui.Row label="Owner">Mira Lane</ui.Row>
              <ui.Row label="Editors">4</ui.Row>
            </ui.RowList>
          </ui.Section>
          <ui.RowList>
            <ui.Row label="Plan">Team</ui.Row>
            <ui.Row label="Seats">12</ui.Row>
          </ui.RowList>
          <ui.Alert tone="danger" title="The last sync failed." description="Edits since 10:42 are only here.">
            <ui.Button>Try again</ui.Button>
          </ui.Alert>
        </ui.Section>
      </Case>
      <Case
        title="In a dialog"
        note="A dialog's body is open ground: a notice keeps its edge there, and a Section its tray and card, which frame what they hold. A popup opened from inside a frame stands on ground of its own."
        layout="wide"
      >
        <InADialog ui={ui} />
      </Case>
      <Case
        title="A choice with its words"
        note="In a row of a card or a table's cell, the plain mark with its words, the row framing it; elsewhere as the style draws it."
        layout="wide"
      >
        <Compare
          ground={
            <ui.CheckboxGroup defaultValue={['pdf']}>
              <div className="grid gap-2">
                <ui.Checkbox value="pdf">PDF, for reading</ui.Checkbox>
                <ui.Checkbox value="docx">Word, for editing</ui.Checkbox>
              </div>
            </ui.CheckboxGroup>
          }
          framed={
            <div className="grid gap-6">
              <ui.Section title="Notifications">
                <ui.RowList>
                  <ui.Row label="Comments">
                    <ui.Checkbox defaultChecked>By email</ui.Checkbox>
                  </ui.Row>
                  <ui.Row label="Mentions">
                    <ui.Checkbox>By email</ui.Checkbox>
                  </ui.Row>
                </ui.RowList>
              </ui.Section>
              <ui.Section title="Reports" content="table">
                <ui.Table aria-label="Reports" head={<ui.TableHead>Report</ui.TableHead>} empty="No reports">
                  <ui.TableRow>
                    <ui.TableCell>
                      <ui.Checkbox defaultChecked>Weekly digest</ui.Checkbox>
                    </ui.TableCell>
                  </ui.TableRow>
                  <ui.TableRow>
                    <ui.TableCell>
                      <ui.Checkbox>Monthly review</ui.Checkbox>
                    </ui.TableCell>
                  </ui.TableRow>
                </ui.Table>
              </ui.Section>
              <ui.Section title="Export" content="figure">
                <ui.CheckboxGroup defaultValue={['pdf']}>
                  <div className="grid gap-2">
                    <ui.Checkbox value="pdf">PDF, for reading</ui.Checkbox>
                    <ui.Checkbox value="docx">Word, for editing</ui.Checkbox>
                  </div>
                </ui.CheckboxGroup>
              </ui.Section>
            </div>
          }
        />
      </Case>
      <Case
        title="A surface of the app's own"
        note="An app's own surface marks what it holds with frame(), setting --frame-inset to its padding; a box that stays a box reads --box-radius, the style's radius on open ground and concentric with the frame inside one."
        layout="wide"
      >
        <Compare
          ground={
            <div className="grid gap-3">
              <ui.Alert tone="info" title="Figures are a day behind." />
              <div aria-hidden="true" className="h-24 rounded-(--box-radius) bg-line-soft" />
            </div>
          }
          framed={
            <div
              {...frame('inset')}
              className="grid gap-3 rounded-lg border border-line bg-page p-(--frame-inset) [--frame-inset:--spacing(4)]"
            >
              <ui.Alert tone="info" title="Figures are a day behind." />
              <div aria-hidden="true" className="h-24 rounded-(--box-radius) bg-line-soft" />
            </div>
          }
        />
      </Case>
    </>
  )
}
