import { Skeleton, SkeletonText } from '../../../../registry/ui/laper2/skeleton'
import { Case } from '../../demo'

export const title = 'Skeleton shapes'

export default function SkeletonShapesDemo() {
  return (
    <>
      <Case
        title="Lines of text"
        note="Laper's SkeletonText: 12px lines 8px apart, each a little shorter or longer, the last ending between a third and two thirds of the way (lines, laper2's own)."
        layout="stack"
      >
        <SkeletonText lines={3} />
        <SkeletonText lines={1} />
      </Case>
      <Case
        title="Shapes"
        note="What a Skeleton stands in for (shape, laper2's own): a line of words, a tile, a plot and a control, each on its own corners."
        layout="stack"
      >
        <Skeleton shape="text" className="w-40" />
        <Skeleton shape="block" className="h-20" />
        <Skeleton shape="plot" className="h-32" />
        <Skeleton shape="control" className="h-8 w-28" />
      </Case>
    </>
  )
}
