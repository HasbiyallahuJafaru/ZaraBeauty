import repeat from "@lib/util/repeat"

/* Same shape as the cart: line items on the left, summary card on the right. */
const SkeletonCartPage = () => {
  return (
    <div className="bg-petal-50 py-10 small:py-14">
      <div className="content-container animate-pulse">
        <div className="mb-6 h-9 w-48 rounded-sm bg-petal-200" />
        <div className="grid grid-cols-1 items-start gap-6 small:grid-cols-[1fr_380px] small:gap-8">
          <div className="rounded-lg border border-ink/10 bg-white px-5 small:px-6">
            {repeat(3).map((i) => (
              <div key={i} className="flex gap-4 border-b border-ink/10 py-5 last:border-b-0">
                <div className="h-20 w-20 shrink-0 rounded-md bg-petal-100 small:h-24 small:w-24" />
                <div className="flex flex-1 flex-col gap-2">
                  <div className="h-4 w-1/2 rounded-sm bg-petal-200" />
                  <div className="h-3 w-1/4 rounded-sm bg-petal-200" />
                  <div className="mt-auto h-9 w-28 rounded-md bg-petal-100" />
                </div>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-4 rounded-lg border border-ink/10 bg-white p-6">
            <div className="h-4 w-32 rounded-sm bg-petal-200" />
            {repeat(3).map((i) => (
              <div key={i} className="flex justify-between">
                <div className="h-4 w-20 rounded-sm bg-petal-200" />
                <div className="h-4 w-16 rounded-sm bg-petal-200" />
              </div>
            ))}
            <div className="h-12 w-full rounded-md bg-petal-200" />
          </div>
        </div>
      </div>
    </div>
  )
}

export default SkeletonCartPage
