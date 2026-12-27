import type { PagePicture } from "@lib/content/page-pictures"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { clx } from "@modules/common/components/ui"
import { getImageProps } from "next/image"
import Film from "./film"

type Crumb = { name: string; href: string }

/*
 * The opening of a page: a big title on the plain side of a picture made for
 * that page. On phones the title stands above the picture, on the same colour.
 */
export default function PageHero({
  title,
  description,
  crumbs = [],
  picture,
  photo,
  testId,
  children,
}: {
  title: string
  description?: string | null
  crumbs?: Crumb[]
  picture?: PagePicture
  /* A single photo set in the admin. It takes the place of the picture. */
  photo?: string
  testId?: string
  children?: React.ReactNode
}) {
  const set = photo ? undefined : picture
  const dark = !!set?.dark

  return (
    <section
      className={clx(
        "zb-page-hero",
        set?.film && "zb-page-hero-tall",
        dark ? "text-white" : "text-ink"
      )}
      style={{ backgroundColor: set?.color ?? "#fce1ea" }}
    >
      {set && <Picture {...set} />}
      {set?.film && <Film {...set.film} />}
      {photo && <Photo src={photo} />}
      <div className="zb-page-hero-text content-container">
        <nav
          aria-label="Breadcrumb"
          className={clx("text-[13px]", dark ? "text-white/85" : "text-ink")}
        >
          <ol className="flex flex-wrap items-center gap-1.5">
            {[{ name: "Home", href: "/" }, ...crumbs].map((c) => (
              <li key={c.href} className="flex items-center gap-1.5">
                <LocalizedClientLink
                  href={c.href}
                  className="underline-offset-4 hover:underline"
                >
                  {c.name}
                </LocalizedClientLink>
                <span aria-hidden="true">/</span>
              </li>
            ))}
            <li aria-current="page" className="font-semibold">
              {title}
            </li>
          </ol>
        </nav>
        <h1
          className={clx("zb-display zb-page-hero-title", dark && "!text-white")}
          data-testid={testId}
        >
          {title}
        </h1>
        {description && (
          <p className="mt-4 max-w-[36ch] text-[17px] leading-relaxed small:mt-6 small:text-[18px]">
            {description}
          </p>
        )}
        {children && <div className="mt-6 small:mt-8">{children}</div>}
      </div>
    </section>
  )
}

/* Phones and wide screens get their own composition, and load only that one. */
function Picture({ wide, phone, alt }: PagePicture) {
  const common = { alt, sizes: "100vw", fetchPriority: "high" as const, loading: "eager" as const }
  const { props: large } = getImageProps({ ...common, src: wide, width: 2560, height: 1056 })
  const { props: small } = getImageProps({ ...common, src: phone, width: 1240, height: 960 })

  return (
    <picture className="zb-page-hero-photo">
      <source media="(min-width: 1024px)" srcSet={large.srcSet ?? large.src} />
      <img {...small} alt={alt} />
    </picture>
  )
}

function Photo({ src }: { src: string }) {
  const { props } = getImageProps({ src, alt: "", width: 1240, height: 960, loading: "eager" })

  return (
    <div className="zb-page-hero-photo zb-page-hero-single">
      <img {...props} alt="" />
    </div>
  )
}
