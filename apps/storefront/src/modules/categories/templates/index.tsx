import { notFound } from "next/navigation"

import { HttpTypes } from "@medusajs/types"
import { OptionValueIds } from "@lib/util/product-option-filters"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import ProductListing from "@modules/store/templates/listing"

export default function CategoryTemplate({
  category,
  sortBy,
  page,
  countryCode,
  optionValueIds,
}: {
  category: HttpTypes.StoreProductCategory
  sortBy?: SortOptions
  page?: string
  countryCode: string
  optionValueIds?: OptionValueIds
}) {
  if (!category || !countryCode) notFound()

  const parents: HttpTypes.StoreProductCategory[] = []
  for (let p = category.parent_category; p; p = p.parent_category) {
    parents.unshift(p)
  }

  const children = category.category_children ?? []
  const image = category.metadata?.image
  const photo = typeof image === "string" && image ? image : undefined

  return (
    <ProductListing
      title={category.name}
      description={category.description}
      crumbs={[
        { name: "Shop all", href: "/store" },
        ...parents.map((p) => ({ name: p.name, href: `/categories/${p.handle}` })),
      ]}
      // A parent category lists its sub-categories; otherwise show the top level.
      chips={children.length ? children : undefined}
      activeHandle={category.handle}
      photo={photo}
      sortBy={sortBy}
      page={page}
      countryCode={countryCode}
      categoryId={category.id}
      optionValueIds={optionValueIds}
    />
  )
}
