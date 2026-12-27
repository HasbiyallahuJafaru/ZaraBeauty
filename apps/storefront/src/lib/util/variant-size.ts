/* A product sold in one form has a variant that Medusa names "Default": not a size. */
export const variantSize = (title?: string | null) =>
  title && !/^default/i.test(title) ? title : undefined
