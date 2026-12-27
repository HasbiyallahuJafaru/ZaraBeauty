import { HttpTypes } from "@medusajs/types"
import { OptionValueIds } from "@lib/util/product-option-filters"
import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import ProductListing from "@modules/store/templates/listing"

export default function CollectionTemplate({
  sortBy,
  collection,
  page,
  countryCode,
  optionValueIds,
}: {
  sortBy?: SortOptions
  collection: HttpTypes.StoreCollection
  page?: string
  countryCode: string
  optionValueIds?: OptionValueIds
}) {
  return (
    <ProductListing
      title={collection.title}
      crumbs={[{ name: "Shop all", href: "/store" }]}
      sortBy={sortBy}
      page={page}
      countryCode={countryCode}
      collectionId={collection.id}
      optionValueIds={optionValueIds}
    />
  )
}
