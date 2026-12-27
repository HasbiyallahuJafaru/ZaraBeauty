import { Suspense } from "react"

import { listCategories } from "@lib/data/categories"
import { pagePictureFor, pagePictures } from "@lib/content/page-pictures"
import { OptionValueIds } from "@lib/util/product-option-filters"
import { clx } from "@modules/common/components/ui"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import PageHero from "@modules/common/components/page-hero"
import SkeletonProductGrid from "@modules/skeletons/templates/skeleton-product-grid"
import SortSelect from "@modules/store/components/refinement-list"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import PaginatedProducts from "@modules/store/templates/paginated-products"

type Crumb = { name: string; href: string }
type Chip = { name: string; handle: string }

/* The one product listing: shop all, categories and collections. */
export default async function ProductListing({
  title,
  description,
  crumbs = [],
  chips,
  activeHandle,
  photo,
  sortBy,
  page,
  countryCode,
  categoryId,
  collectionId,
  optionValueIds,
}: {
  title: string
  description?: string | null
  crumbs?: Crumb[]
  chips?: Chip[]
  activeHandle?: string
  /* A photo set in the admin, shown in place of our own picture. */
  photo?: string
  sortBy?: SortOptions
  page?: string
  countryCode: string
  categoryId?: string
  collectionId?: string
  optionValueIds?: OptionValueIds
}) {
  const pageNumber = page ? parseInt(page) || 1 : 1
  const sort = sortBy || "created_at"

  const categoryChips =
    chips ??
    (await listCategories({ fields: "id,name,handle,parent_category_id" })
      .then((all) =>
        all
          .filter((c) => !c.parent_category_id)
          .map((c) => ({ name: c.name, handle: c.handle }))
      )
      .catch(() => []))

  const chipClass = (active: boolean) =>
    clx(
      "shrink-0 whitespace-nowrap rounded-md border px-4 h-9 inline-flex items-center text-[13px] font-semibold transition-colors",
      active
        ? "border-ink bg-brand-200 text-ink"
        : "border-ink/15 bg-white text-ink hover:border-ink"
    )

  return (
    <div data-testid="category-container">
      <PageHero
        title={title}
        description={description}
        crumbs={crumbs}
        picture={pagePictureFor(activeHandle) ?? pagePictures.store}
        photo={photo}
        testId="category-page-title"
      />

      <div className="content-container pt-8 small:pt-10">
        <div>
          <div className="flex flex-col gap-4 small:flex-row small:items-center small:justify-between">
            {categoryChips.length > 0 && (
              <ul className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 small:mx-0 small:flex-wrap small:px-0">
                <li>
                  <LocalizedClientLink
                    href="/store"
                    className={chipClass(!activeHandle)}
                  >
                    All
                  </LocalizedClientLink>
                </li>
                {categoryChips.map((c) => (
                  <li key={c.handle}>
                    <LocalizedClientLink
                      href={`/categories/${c.handle}`}
                      className={chipClass(c.handle === activeHandle)}
                      aria-current={
                        c.handle === activeHandle ? "page" : undefined
                      }
                    >
                      {c.name}
                    </LocalizedClientLink>
                  </li>
                ))}
              </ul>
            )}
            <SortSelect sortBy={sort} data-testid="sort-by-container" />
          </div>
        </div>
      </div>

      <div className="content-container pb-16 pt-6 small:pb-24">
        <Suspense fallback={<SkeletonProductGrid />}>
          <PaginatedProducts
            sortBy={sort}
            page={pageNumber}
            categoryId={categoryId}
            collectionId={collectionId}
            countryCode={countryCode}
            optionValueIds={optionValueIds}
          />
        </Suspense>
      </div>
    </div>
  )
}
