import { CodeBlock } from '../../../../registry/ui/wren/code-block'
import { CopyField } from '../../../../registry/ui/wren/copy-field'
import { Section } from '../../../../registry/ui/wren/section'
import { Case } from '../../demo'

export const title = 'CodeBlock'

const CONFIG = `
// Read once at start, from the environment
const config = {
  port: 4000,
  database: process.env.DATABASE_URL,
  retries: 3,
}

export default config
`

const LOG = `[09:12:01] Reading 1,204 files
[09:12:04] Indexed 1,198 files, skipped 6 that could not be read: they are listed in skipped.txt beside the index, with the reason each was skipped
[09:12:04] Done in 3.2s`

export default function CodeBlockDemo() {
  return (
    <>
      <Case
        title="Many lines"
        note="Under the pointer or the focus, the copy button shows in the top corner and the language in the bottom one. The blank lines round the code are neither shown nor copied."
        layout="wide"
      >
        <CodeBlock label="Configuration" language="TypeScript">
          {CONFIG}
        </CodeBlock>
      </Case>
      <Case
        title="One line"
        note="Too low for the copy button over the language, so under the pointer the language stands beside the button."
        layout="wide"
      >
        <CodeBlock label="Install command" language="Shell">
          bun add @base-ui/react
        </CodeBlock>
      </Case>
      <Case title="A long line scrolls, or wraps" layout="wide">
        <CodeBlock label="Log" language="Log">
          {LOG}
        </CodeBlock>
        <CodeBlock label="Log" language="Log" wrap>
          {LOG}
        </CodeBlock>
      </Case>
      <Case title="Edged, and bare" layout="wide">
        <CodeBlock label="Configuration" language="TypeScript" variant="outlined">
          {CONFIG}
        </CodeBlock>
        <CodeBlock label="Configuration" language="TypeScript" variant="borderless">
          {CONFIG}
        </CodeBlock>
      </Case>
      <Case
        title="In a section's card"
        note="Inside a frame it keeps its fill, rounded concentric with the frame's corner; edged, it lets its edge go."
        layout="wide"
      >
        <Section title="Configuration" content="figure">
          <div className="grid gap-4">
            <CodeBlock label="Configuration" language="TypeScript">
              {CONFIG}
            </CodeBlock>
            <CodeBlock label="Install command" language="Shell" variant="outlined">
              bun add @base-ui/react
            </CodeBlock>
          </div>
        </Section>
      </Case>
      <Case title="A command in a row" note="One command to copy, in a row of its own, is a CopyField." layout="stack">
        <CopyField label="Install command" value="bun add @base-ui/react" prefix="$" />
      </Case>
    </>
  )
}
