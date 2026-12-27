"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"

import { SortOptions, sortOptions } from "./sort-products"

/* Sort dropdown for product listings. Changing it resets to page 1. */
const SortSelect = ({
  sortBy,
  "data-testid": dataTestId,
}: {
  sortBy: SortOptions
  "data-testid"?: string
}) => {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const onChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set("sortBy", value)
    params.delete("page")
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <label className="flex shrink-0 items-center gap-3 text-[13px] font-semibold text-ink">
      <span className="text-ink-500">Sort by</span>
      <select
        value={sortBy}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 rounded-md border border-ink/15 bg-white pl-3 pr-8 text-[13px] font-semibold text-ink hover:border-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-200"
        data-testid={dataTestId}
      >
        {sortOptions.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}

export default SortSelect
