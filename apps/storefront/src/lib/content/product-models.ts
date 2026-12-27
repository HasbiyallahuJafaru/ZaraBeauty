/*
 * The products on Zarah Beauty's flyer (brand/BRAND.md) in 3D, keyed by product
 * handle: a store product with the same handle gets its price and add to bag on
 * the home page, and "View in 3D" on its own page.
 * The containers follow the flyer. Check them against the real packaging.
 */
export type ProductModel = {
  src: string
  /* Which container, and so which parts, materials and movement it has. */
  kind: "soap" | "scrub" | "cream" | "oil" | "serum" | "sunscreen"
  title: string
  /*
   * COPY: Review before shipping. The words come from the flyer, without the
   * claims that need proof (brand/BRAND.md, section 7). `lead` and `details`
   * are also printed on the label.
   */
  blurb: string
  lead: string
  details: { title: string; text: string }[]
  /* Describes the still picture. */
  alt: string
  /* Product name as printed on the label. */
  label: string[]
  /* Button text, for containers that open. */
  opening?: { open: string; close: string }
}

const jar = { open: "Open the jar", close: "Close the jar" }

export const productModels: Record<string, ProductModel> = {
  "strong-whitening-repair-soap": {
    src: "/models/zarah-jar.glb",
    kind: "soap",
    title: "Strong Whitening Repair Soap",
    blurb:
      "A carefully prepared skincare soap made with natural raw materials, essential oils and botanical powders.",
    lead: "Cleanse. Repair. Renew.",
    details: [
      {
        title: "What's inside",
        text: "Neem, royal jelly, aloe vera, essential oils and botanical powders. For face and body.",
      },
      {
        title: "How to use",
        text: "Wet skin with warm water. Massage in gentle circles. On the body, leave for 5 to 10 minutes. Rinse well and pat dry.",
      },
    ],
    alt: "Black jar with a ribbed gold lid and a pink and white label, with aloe vera, honeycomb and neem beside it",
    label: ["STRONG WHITENING", "REPAIR SOAP"],
    opening: jar,
  },
  "brightening-body-oil": {
    src: "/models/zarah-oil.glb",
    kind: "oil",
    title: "Brightening Body Oil",
    blurb: "Deeply nourishes and locks in moisture for soft, radiant skin.",
    lead: "Nourish and lock in moisture",
    details: [
      { title: "What it does", text: "Deeply nourishes skin and locks in moisture." },
      { title: "The finish", text: "Soft, radiant, glowing skin." },
    ],
    alt: "Amber oil bottle with a pearl cap and a pink and white label, with nuts beside it",
    label: ["BRIGHTENING", "BODY OIL"],
    opening: { open: "Open the bottle", close: "Close the bottle" },
  },
  "exfoliating-scrub": {
    src: "/models/zarah-jar.glb",
    kind: "scrub",
    title: "Exfoliating Scrub",
    blurb: "Lifts away dead skin cells for a smoother, brighter-looking finish.",
    lead: "Smooth away dead skin",
    details: [
      {
        title: "What it does",
        text: "Removes dead skin cells, unclogs pores and improves texture.",
      },
      { title: "The finish", text: "Skin that feels smoother and looks brighter." },
    ],
    alt: "Black jar with a black lid and a pink and white label, with coffee beans and brown sugar cubes beside it",
    label: ["EXFOLIATING", "SCRUB"],
    opening: jar,
  },
  "brightening-body-cream": {
    src: "/models/zarah-jar.glb",
    kind: "cream",
    title: "Brightening Body Cream",
    blurb: "Hydrates and keeps your skin soft and radiant all day.",
    lead: "Soft and radiant all day",
    details: [
      { title: "What it does", text: "Hydrates skin and keeps it soft all day." },
      { title: "The finish", text: "An even, radiant look." },
    ],
    alt: "Black jar with a pearl lid and a pink and white label, with white blossoms beside it",
    label: ["BRIGHTENING", "BODY CREAM"],
    opening: jar,
  },
  "glow-boost-serum": {
    src: "/models/zarah-serum.glb",
    kind: "serum",
    title: "Glow Boost Serum",
    blurb: "A few drops for a brighter-looking complexion.",
    lead: "For a brighter look",
    details: [
      { title: "What it does", text: "Gives your complexion a brighter look." },
      { title: "The format", text: "A light serum with a dropper, so you use only what you need." },
    ],
    alt: "Dark dropper bottle with a pink and white label, with citrus slices and mint leaves beside it",
    label: ["GLOW BOOST", "SERUM"],
    opening: { open: "Lift the dropper", close: "Close the bottle" },
  },
  "daily-sun-care": {
    src: "/models/zarah-sunscreen.glb",
    kind: "sunscreen",
    title: "Daily Sun Care",
    blurb: "Everyday sunscreen for your skin.",
    lead: "Daily sun care",
    details: [
      { title: "What it does", text: "Helps protect your skin from UVA and UVB rays." },
      { title: "When to use it", text: "Every day, before you go out in the sun." },
    ],
    alt: "Hot pink and white sunscreen tube on a white cap, with chamomile and rosemary beside it",
    label: ["SUN", "SCREEN"],
  },
}

export const productStill = (
  handle: string,
  shape: "wide" | "phone" | "card" | "open"
) => `/products-3d/${handle}-${shape}.webp`
