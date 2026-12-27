export type SortOptions = "price_asc" | "price_desc" | "created_at"

export const sortOptions: { value: SortOptions; label: string }[] = [
  { value: "created_at", label: "Newest" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
]
