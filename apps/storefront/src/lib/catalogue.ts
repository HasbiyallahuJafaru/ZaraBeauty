import type { FetchArgs, FetchInput } from "@medusajs/js-sdk"

/*
 * A shop without a backend: products are shown from a saved copy and people ask
 * about them, but there is no bag, checkout or account. Set
 * NEXT_PUBLIC_CATALOGUE_ONLY=true to use it. `save-catalogue.mjs` renews the copy.
 */
export const CATALOGUE_ONLY = process.env.NEXT_PUBLIC_CATALOGUE_ONLY === "true"

type Item = Record<string, unknown> & {
  id: string
  title?: string
  description?: string | null
  categories?: { id: string }[]
}
type SearchQuery = { filters?: unknown; pagination?: { take?: number; skip?: number } }

const has = (wanted: unknown, value: unknown) =>
  wanted === undefined || [wanted as string].flat().includes(value as string)

const mentions = (item: Item, words: unknown) =>
  String(words ?? "")
    .toLowerCase()
    .split(/\s+/)
    .every((word) => `${item.title} ${item.description}`.toLowerCase().includes(word))

/* Answers what the backend would, for everything that only reads the catalogue. */
export const readCatalogue = async (input: FetchInput, init?: FetchArgs) => {
  // Loaded when asked for, so the browser only fetches it to search.
  const { default: saved } = await import("./content/saved-catalogue.json")
  const products = saved.products as unknown as Item[]
  const [, , kind, id] = input.toString().split("?")[0].split("/")
  const query = (init?.query ?? {}) as Record<string, unknown>
  const offset = Number(query.offset ?? 0)
  const limit = Number(query.limit ?? 100)

  const list = (name: string, items: Item[]) => {
    const found = items.filter(
      (item) =>
        has(query.id, item.id) &&
        has(query.handle, item.handle) &&
        mentions(item, query.q) &&
        (query.category_id === undefined ||
          item.categories?.some((category) => has(query.category_id, category.id)))
    )
    return { [name]: found.slice(offset, offset + limit), count: found.length, offset, limit }
  }

  if (kind === "regions")
    return id ? { region: saved.regions.find((region) => region.id === id) } : { regions: saved.regions }
  if (kind === "products") return list("products", products)
  if (kind === "product-categories")
    return list("product_categories", saved.product_categories as unknown as Item[])
  if (kind === "collections" && !id) return list("collections", saved.collections)
  if (kind === "locales") return { locales: [] }
  if (kind === "search") {
    const { queries } = init?.body as unknown as { queries: SearchQuery[] }
    return {
      results: queries.map(({ filters, pagination: { take = 12, skip = 0 } = {} }) => {
        // The words are somewhere inside the filters, as `q`.
        const words = /"q":"((?:[^"\\]|\\.)*)"/.exec(JSON.stringify(filters) ?? "")?.[1]
        const found = products.filter((product) => mentions(product, words))
        return {
          hits: found.slice(skip, skip + take).map((product) => ({
            id: product.id,
            document: {
              ...product,
              thumbnail: `/products-3d/${product.handle}-card.webp`,
            },
          })),
          metadata: { count: found.length, take, skip },
        }
      }),
    }
  }
  throw new Error("The online bag isn't open yet. Please contact us to order.")
}
