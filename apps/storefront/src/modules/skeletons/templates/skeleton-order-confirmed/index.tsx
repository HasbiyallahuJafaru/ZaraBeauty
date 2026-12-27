const SkeletonOrderConfirmed = () => (
  <div
    className="animate-pulse bg-petal-50 py-8 small:py-12"
    aria-busy="true"
    aria-label="Loading your order"
  >
    <div className="content-container grid grid-cols-1 items-start gap-5 small:grid-cols-[minmax(0,1fr)_380px] small:gap-6">
      <div className="h-[260px] rounded-lg bg-brand-100 small:col-span-2" />
      <div className="flex flex-col gap-5 small:gap-6">
        <div className="h-[240px] rounded-lg bg-petal-200" />
        <div className="h-[220px] rounded-lg bg-petal-200" />
      </div>
      <div className="h-[420px] rounded-lg bg-petal-200" />
    </div>
  </div>
)

export default SkeletonOrderConfirmed
