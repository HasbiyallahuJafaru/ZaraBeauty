"use client"

import { clx } from "@modules/common/components/ui"
import { usePathname, useSearchParams } from "next/navigation"
import Link from "next/link"

/* Page numbers to show: all of them up to 7, else first, last and a window. */
const pagesFor = (page: number, total: number): (number | "gap")[] => {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  // Near either end, show five in a row rather than an ellipsis hiding one page.
  const start = page <= 4 ? 2 : Math.min(page - 1, total - 4)
  const end = page >= total - 3 ? total - 1 : Math.max(page + 1, 5)
  return [
    1,
    ...(start > 2 ? ["gap" as const] : []),
    ...Array.from({ length: end - start + 1 }, (_, i) => start + i),
    ...(end < total - 1 ? ["gap" as const] : []),
    total,
  ]
}

export function Pagination({
  page,
  totalPages,
  "data-testid": dataTestid,
}: {
  page: number
  totalPages: number
  "data-testid"?: string
}) {
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const hrefFor = (p: number) => {
    const params = new URLSearchParams(searchParams)
    params.set("page", String(p))
    return `${pathname}?${params.toString()}`
  }

  return (
    <nav aria-label="Pagination" className="mt-12 flex justify-center">
      <ul className="flex items-center gap-2" data-testid={dataTestid}>
        {pagesFor(page, totalPages).map((p, i) =>
          p === "gap" ? (
            <li key={`gap-${i}`} className="px-1 text-ink-400" aria-hidden="true">
              …
            </li>
          ) : (
            <li key={p}>
              <Link
                href={hrefFor(p)}
                aria-current={p === page ? "page" : undefined}
                className={clx(
                  "zb-num inline-flex h-10 min-w-10 items-center justify-center rounded-md border px-3 text-[14px] font-bold transition-colors",
                  p === page
                    ? "pointer-events-none border-ink bg-brand-200 text-ink"
                    : "border-ink/15 bg-white text-ink hover:border-ink"
                )}
              >
                {p}
              </Link>
            </li>
          )
        )}
      </ul>
    </nav>
  )
}
