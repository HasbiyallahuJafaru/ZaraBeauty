export default function Loading() {
  return (
    <div className="flex animate-pulse flex-col gap-4" aria-busy="true" aria-label="Loading">
      <div className="h-8 w-48 rounded-sm bg-petal-200" />
      <div className="h-4 w-64 rounded-sm bg-petal-200" />
      <div className="grid grid-cols-2 gap-3">
        <div className="h-24 rounded-md bg-petal-100" />
        <div className="h-24 rounded-md bg-petal-100" />
      </div>
      <div className="h-16 rounded-md bg-petal-100" />
      <div className="h-16 rounded-md bg-petal-100" />
    </div>
  )
}
