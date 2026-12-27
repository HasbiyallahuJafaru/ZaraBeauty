import { clx } from "@modules/common/components/ui"

type SearchFormProps = {
  countryCode: string
  defaultValue?: string
  className?: string
}

/** Plain GET form so search works without JavaScript and for browser agents. */
const SearchForm = ({ countryCode, defaultValue, className }: SearchFormProps) => (
  <form
    role="search"
    method="get"
    action={`/${countryCode}/search`}
    className={clx("flex gap-2", className)}
    {...{
      toolname: "search_products",
      tooldescription: "Search the store's products by keyword",
    }}
  >
    <label htmlFor="search-q" className="sr-only">
      Search products
    </label>
    <input
      id="search-q"
      type="search"
      name="q"
      defaultValue={defaultValue}
      placeholder="Search products"
      className="h-12 min-w-0 flex-1 rounded-md border border-ink/15 bg-white px-4 text-[15px] text-ink placeholder:text-ink-400 focus-visible:border-ink focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-200"
    />
    <button
      type="submit"
      className="zb-btn-primary px-6"
    >
      Search
    </button>
  </form>
)

export default SearchForm
