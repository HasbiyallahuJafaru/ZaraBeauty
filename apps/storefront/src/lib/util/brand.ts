/*
 * Business details shown in the footer and contact page. Each one is optional
 * and only rendered once it's set in the environment.
 */
export const brand = {
  name: "Zarah Beauty Clinic & Spa",
  // Registered company or business name, with its RC or BN number.
  legalName: process.env.NEXT_PUBLIC_BRAND_LEGAL_NAME || "",
  whatsapp: process.env.NEXT_PUBLIC_BRAND_WHATSAPP || "",
  phone: process.env.NEXT_PUBLIC_BRAND_PHONE || "",
  email: process.env.NEXT_PUBLIC_BRAND_EMAIL || "",
  instagram: process.env.NEXT_PUBLIC_BRAND_INSTAGRAM || "",
  address: process.env.NEXT_PUBLIC_BRAND_ADDRESS || "",
  hours: process.env.NEXT_PUBLIC_BRAND_HOURS || "",
}

// wa.me needs the number in international format without "+" or spaces.
export const whatsappLink = (message?: string) => {
  const digits = brand.whatsapp.replace(/\D/g, "")
  if (!digits) {
    return ""
  }
  const text = message ? `?text=${encodeURIComponent(message)}` : ""
  return `https://wa.me/${digits}${text}`
}
