import { Skeleton } from '../../../../registry/ui/cromma/skeleton'
import { Case } from '../../demo'

export const title = 'Skeleton shapes'

export default function SkeletonShapesDemo() {
  return (
    <Case
      title="Shapes"
      note="What a Skeleton stands in for (shape, cromma's own): a line of words, or a tag or a dot, fully round."
      layout="stack"
    >
      <Skeleton className="h-3 w-40" />
      <Skeleton shape="round" className="h-3.5 w-10" />
      <Skeleton shape="round" className="size-4.5" />
    </Case>
  )
}
