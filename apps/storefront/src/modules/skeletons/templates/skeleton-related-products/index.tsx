import repeat from "@lib/util/repeat"
import SkeletonProductPreview from "@modules/skeletons/components/skeleton-product-preview"

const SkeletonRelatedProducts = () => {
  return (
    <div className="content-container">
      <div className="mb-8 h-9 w-64 animate-pulse rounded-sm bg-petal-200 small:h-11" />
      <ul className="grid grid-cols-2 gap-x-3 gap-y-10 xsmall:gap-x-5 small:grid-cols-4 small:gap-x-6">
        {repeat(4).map((index) => (
          <li key={index}>
            <SkeletonProductPreview />
          </li>
        ))}
      </ul>
    </div>
  )
}

export default SkeletonRelatedProducts
