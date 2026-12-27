/* Variant name worth showing, or null for Medusa's "Default variant". */
export const variantTitle = (item: {
  variant_title?: string | null
  variant?: { title?: string | null } | null
}) => {
  const title = item.variant?.title ?? item.variant_title
  return title && !/^default/i.test(title) ? title : null
}
