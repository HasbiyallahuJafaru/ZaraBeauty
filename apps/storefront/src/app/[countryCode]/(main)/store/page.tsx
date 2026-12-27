import { Metadata } from "next"

import { SortOptions } from "@modules/store/components/refinement-list/sort-products"
import ProductListing from "@modules/store/templates/listing"

export const metadata: Metadata = {
  title: "Shop all",
  description: "Skincare soap, body oil, creams, serum and sun care from Zarah Beauty Clinic & Spa.",
}

export default async function StorePage(props: {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<{ sortBy?: SortOptions; page?: string }>
}) {
  const { countryCode } = await props.params
  const { sortBy, page } = await props.searchParams

  return (
    <ProductListing
      title="Shop all"
      sortBy={sortBy}
      page={page}
      countryCode={countryCode}
    />
  )
}
