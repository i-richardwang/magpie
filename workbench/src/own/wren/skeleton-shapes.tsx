import { SkeletonAvatar, SkeletonButton, SkeletonText } from '../../../../registry/ui/wren/skeleton'
import { Case } from '../../demo'

export const title = 'Skeleton shapes'

export default function SkeletonShapesDemo() {
  return (
    <>
      <Case
        title="Lines of text"
        note="Each takes exactly the line box of its step of the type scale, so nothing shifts as the words arrive; of several, the last stops two thirds of the way."
        layout="stack"
      >
        <SkeletonText size="heading" className="w-48" />
        <SkeletonText rows={3} />
        <SkeletonText size="caption" rows={2} />
      </Case>
      <Case title="An avatar" note="At the Avatar's size and in its shape.">
        <SkeletonAvatar />
      </Case>
      <Case title="Buttons" note="At a Button's height, small or not, and square where it is only an icon.">
        <SkeletonButton />
        <SkeletonButton size="sm" />
        <SkeletonButton icon />
        <SkeletonButton size="sm" icon />
      </Case>
      <Case title="Together" note="A person's entry while it loads." layout="stack">
        <div className="grid gap-3 rounded-lg border border-line p-4">
          <div className="flex items-center gap-3">
            <SkeletonAvatar />
            <SkeletonText size="control" className="w-32" />
          </div>
          <SkeletonText rows={2} />
          <div className="flex gap-2">
            <SkeletonButton size="sm" />
            <SkeletonButton size="sm" icon />
          </div>
        </div>
      </Case>
    </>
  )
}
