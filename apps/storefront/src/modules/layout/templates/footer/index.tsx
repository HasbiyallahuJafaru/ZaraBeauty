import { listCategories } from "@lib/data/categories"
import { brand, whatsappLink } from "@lib/util/brand"
import { Wordmark } from "@modules/common/components/brand"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CookieSettingsButton from "@modules/layout/components/cookie-notice/settings-button"

const help = [
  { label: "Delivery", href: "/shipping" },
  { label: "Returns", href: "/returns" },
  { label: "Contact us", href: "/contact" },
]

export default async function Footer() {
  const categories = await listCategories({
    fields: "id,name,handle,parent_category_id",
  }).catch(() => [])

  const topCategories = (categories ?? [])
    .filter((c) => !c.parent_category_id)
    .slice(0, 6)
  const wa = whatsappLink("Hi Zarah Beauty, I have a question about")
  const instagram = brand.instagram.replace(/^@/, "")

  return (
    <footer className="zb-footer bg-blush text-ink">
      <div className="content-container pt-16 small:pt-24">
        <div className="grid gap-12 small:grid-cols-12 small:gap-10">
          <div className="flex flex-col items-start small:col-span-5">
            <Wordmark className="!h-[84px] small:!h-[104px]" />
            {/* COPY: Review before shipping */}
            <p className="mt-6 max-w-[30ch] text-[17px] leading-relaxed small:text-[18px]">
              Quality skincare from our clinic and spa, carefully prepared.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              {wa ? (
                <a href={wa} target="_blank" rel="noreferrer" className="zb-btn-primary">
                  Chat on WhatsApp
                </a>
              ) : (
                <LocalizedClientLink href="/contact" className="zb-btn-primary">
                  Talk to us
                </LocalizedClientLink>
              )}
              {instagram && (
                <a
                  href={`https://instagram.com/${instagram}`}
                  target="_blank"
                  rel="noreferrer"
                  className="zb-btn-light"
                >
                  Instagram
                </a>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 xsmall:grid-cols-3 small:col-span-7 small:pt-3">
            <FooterColumn title="Shop" className="row-span-2 xsmall:row-span-1">
              <FooterLink href="/store">Shop all</FooterLink>
              {topCategories.map((c) => (
                <FooterLink key={c.id} href={`/categories/${c.handle}`}>
                  {c.name}
                </FooterLink>
              ))}
            </FooterColumn>

            <FooterColumn title="Help">
              {help.map((l) => (
                <FooterLink key={l.href} href={l.href}>
                  {l.label}
                </FooterLink>
              ))}
            </FooterColumn>

            <FooterColumn title="Clinic">
              <FooterLink href="/treatments">Treatments</FooterLink>
              <FooterLink href="/contact">Book a consultation</FooterLink>
              {brand.address && <li className="pt-2">{brand.address}</li>}
              {brand.hours && <li>{brand.hours}</li>}
              {brand.phone && (
                <li>
                  <a href={`tel:${brand.phone.replace(/\s/g, "")}`} className={linkClass}>
                    {brand.phone}
                  </a>
                </li>
              )}
              {brand.email && (
                <li className="break-words">
                  <a href={`mailto:${brand.email}`} className={linkClass}>
                    {brand.email}
                  </a>
                </li>
              )}
            </FooterColumn>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-5 text-[14px] small:mt-20 small:flex-row small:items-end small:justify-between small:gap-16">
          {/* COPY: Review before shipping */}
          <p className="max-w-[62ch] leading-relaxed text-ink-500">
            Our products are not intended to diagnose, treat, cure or prevent
            any disease. Speak to your doctor if you are pregnant, nursing or
            on medication.
          </p>
          <ul className="flex shrink-0 flex-wrap gap-x-6 gap-y-1">
            <FooterLink href="/terms">Terms</FooterLink>
            <FooterLink href="/privacy">Privacy</FooterLink>
            <li>
              <CookieSettingsButton className={linkClass} />
            </li>
          </ul>
        </div>
        <p className="mt-5 text-[14px] text-ink-500">
          © {new Date().getFullYear()} {brand.name}
        </p>
      </div>

      {/* The name signs off the page, cut by its bottom edge. */}
      <p aria-hidden="true" className="zb-footer-name">
        Zarah Beauty
      </p>
    </footer>
  )
}

const linkClass =
  "inline-block py-1 underline-offset-4 transition-colors hover:text-brand-600 hover:underline"

const FooterColumn = ({
  title,
  className,
  children,
}: {
  title: string
  className?: string
  children: React.ReactNode
}) => (
  <div className={className}>
    <h2 className="font-display text-[26px] font-semibold leading-tight">
      {title}
    </h2>
    <ul className="mt-3 flex flex-col gap-1 text-[16px]">{children}</ul>
  </div>
)

const FooterLink = ({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) => (
  <li>
    <LocalizedClientLink href={href} className={linkClass}>
      {children}
    </LocalizedClientLink>
  </li>
)
