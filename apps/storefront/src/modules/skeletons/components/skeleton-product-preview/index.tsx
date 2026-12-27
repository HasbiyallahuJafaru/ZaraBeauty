/* Same shape as the product card: square photo, then name, size, price, button. */
const SkeletonProductPreview = () => {
  return (
    <div className="flex h-full animate-pulse flex-col">
      <div className="aspect-square w-full rounded-lg bg-petal-200" />
      <div className="flex flex-col gap-2 pt-4">
        <div className="h-6 w-4/5 rounded-sm bg-petal-200" />
        <div className="h-3 w-1/4 rounded-sm bg-petal-200" />
        <div className="mt-2 h-4 w-2/5 rounded-sm bg-petal-200" />
        <div className="mt-3 h-10 w-full rounded-md bg-petal-100" />
      </div>
    </div>
  )
}

export default SkeletonProductPreview
