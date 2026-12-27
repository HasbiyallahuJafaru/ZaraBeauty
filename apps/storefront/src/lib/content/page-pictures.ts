/*
 * The picture at the top of each page. Every one is lit and rendered for that
 * page from our own 3D products: see zarabeauty/render. `color` is the colour
 * of the set behind the title, and `dark` says whether that text is white.
 */
export type PageFilm = { wide: string; phone: string; about: string }

export type PagePicture = {
  wide: string
  phone: string
  alt: string
  color: string
  dark: boolean
  /* Plays over the picture, which must be its first frame. */
  film?: PageFilm
}

const picture = (
  name: string,
  alt: string,
  color: string,
  dark: boolean
): PagePicture => ({
  wide: `/pages/${name}-wide.webp`,
  phone: `/pages/${name}-phone.webp`,
  alt,
  color,
  dark,
})

export const pagePictures = {
  store: picture(
    "store",
    "The six Zarah Beauty products standing in shallow pink water with white blossoms",
    "#d21046",
    true
  ),
  treatments: picture(
    "treatments",
    "A white porcelain vase on a stand draped in pink satin, with white blossoms",
    "#ef93a8",
    false
  ),
}

// Keyed by category handle.
const categoryPictures: Record<string, PagePicture> = {
  serums: picture(
    "serums",
    "Glow Boost Serum pouring from its dropper, with lemon and mint in shallow water",
    "#8f0d31",
    true
  ),
  "cleanse-and-scrub": picture(
    "cleanse-and-scrub",
    "Strong Whitening Repair Soap and Exfoliating Scrub, open, with honeycomb, sugar and coffee beans",
    "#ee7f9e",
    false
  ),
  "sun-care": picture(
    "sun-care",
    "Daily Sun Care on pink sand in front of a pink sun, with chamomile and rosemary",
    "#f8a89c",
    false
  ),
  "oils-and-creams": picture(
    "oils-and-creams",
    "Brightening Body Oil and Body Cream on dark marble with argan nuts and blossoms",
    "#621a10",
    true
  ),
}

/* Shop all and collections have no handle here, so they show the whole range. */
export const pagePictureFor = (handle?: string) =>
  handle ? categoryPictures[handle] : pagePictures.store
