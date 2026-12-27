import { Metadata } from "next"
import { notFound } from "next/navigation"

import { listProducts } from "@lib/data/products"
import { getRegion } from "@lib/data/regions"
import ProductPreview from "@modules/products/components/product-preview"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import SearchForm from "@modules/search/components/search-form"

const RESULT_LIMIT = 24

type Props = {
  params: Promise<{ countryCode: string }>
  searchParams: Promise<{ q?: string | string[] }>
}

const getQuery = (q?: string | string[]) =>
  (Array.isArray(q) ? q[0] : q)?.trim().slice(0, 200) ?? ""

export async function generateMetadata(props: Props): Promise<Metadata> {
  const query = getQuery((await props.searchParams).q)
  return {
    title: query ? `Search results for "${query}"` : "Search",
    robots: { index: false, follow: true },
  }
}

export default async function SearchPage(props: Props) {
  const { countryCode } = await props.params
  const query = getQuery((await props.searchParams).q)

  const region = await getRegion(countryCode)
  if (!region) {
    notFound()
  }

  const { response } = query
    ? await listProducts({
        countryCode,
        queryParams: { q: query, limit: RESULT_LIMIT },
      })
    : { response: { products: [], count: 0 } }

  return (
    <div data-testid="search-container">
      <section className="border-b border-ink/10 bg-petal-50">
        <div className="content-container py-8 small:py-10">
          <h1 className="zb-display break-words text-[34px] small:text-[44px]">
            {query ? `Results for “${query}”` : "Search"}
          </h1>
          <SearchForm countryCode={countryCode} defaultValue={query} className="mt-5 max-w-xl" />
        </div>
      </section>
      <div className="content-container py-8 small:py-12">
      {query && (
        <p className="zb-num mb-5 text-[13px] font-semibold text-ink-500">
          {response.count} {response.count === 1 ? "product" : "products"} found
        </p>
      )}
      {query && response.products.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-[17px] font-bold text-ink">No products match your search</p>
          <p className="mt-1 text-[14px] text-ink-500">Try a different word, or browse everything we carry.</p>
          <LocalizedClientLink href="/store" className="zb-btn-primary mt-6">
            Shop all
          </LocalizedClientLink>
        </div>
      ) : (
        <ul
          className="grid w-full grid-cols-2 gap-3 xsmall:gap-4 small:grid-cols-3"
          data-testid="search-results"
        >
          {response.products.map((product) => (
            <li key={product.id}>
              <ProductPreview product={product} region={region} isFeatured />
            </li>
          ))}
        </ul>
      )}
      </div>
    </div>
  )
}
