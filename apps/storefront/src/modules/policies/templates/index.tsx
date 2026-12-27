import { convertToLocale } from "@lib/util/money"
import { formatDayRange, StorePolicies } from "@lib/util/store-policies"

export const formatShippingRate = (rate: number, currencyCode: string) =>
  rate === 0 ? "Free" : convertToLocale({ amount: rate, currency_code: currencyCode })

export const PolicyPage = ({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) => (
  <div data-testid="policy-page">
    <section className="border-b border-ink/10 bg-petal-50">
      <div className="content-container py-8 small:py-10">
        <h1 className="zb-display text-[46px] leading-[1.05] small:text-[64px]">{title}</h1>
      </div>
    </section>
    <div className="content-container py-10 small:py-14">
      <div className="flex max-w-[68ch] flex-col gap-5 text-[15px] leading-relaxed text-ink">
        {children}
      </div>
    </div>
  </div>
)

export const PoliciesUnavailable = () => (
  <p className="text-ink-500">
    Policy details for this region haven&apos;t been published yet.
  </p>
)

export const ShippingSummary = ({
  policies,
  currencyCode,
}: {
  policies: StorePolicies
  currencyCode: string
}) => (
  <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
    <dt className="text-ink-500">Shipping rate</dt>
    <dd>{formatShippingRate(policies.shippingRate, currencyCode)}</dd>
    <dt className="text-ink-500">Processing time</dt>
    <dd>{formatDayRange(policies.handlingDays)} business days</dd>
    <dt className="text-ink-500">Delivery time</dt>
    <dd>{formatDayRange(policies.transitDays)} business days after dispatch</dd>
  </dl>
)

/** Section headings double as the page's contents list. */
export type PolicySection = {
  id: string
  title: string
  body: React.ReactNode
}

export const policyLinkClass =
  "font-semibold text-ink underline underline-offset-4 hover:text-brand-600"

/**
 * Terms that limit what we owe must stand out from the rest of the page
 * (Federal Competition and Consumer Protection Act 2018, section 128).
 */
export const PolicyNotice = ({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) => (
  <aside className="flex flex-col gap-3 rounded-lg bg-brand-100 p-5 text-ink small:p-6">
    <h2 className="zb-h3">{title}</h2>
    {children}
  </aside>
)

export const PolicyList = ({ items }: { items: React.ReactNode[] }) => (
  <ul className="flex list-disc flex-col gap-2 pl-5 marker:text-brand-500">
    {items.map((item, i) => (
      <li key={i}>{item}</li>
    ))}
  </ul>
)

export const PolicySections = ({
  updated,
  sections,
}: {
  updated: string
  sections: PolicySection[]
}) => (
  <>
    <nav aria-label="On this page" className="border-y border-ink/10 py-5">
      <ol className="grid list-inside list-decimal gap-x-8 gap-y-2 xsmall:grid-cols-2">
        {sections.map(({ id, title }) => (
          <li key={id}>
            <a href={`#${id}`} className="hover:underline underline-offset-4">
              {title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
    {sections.map(({ id, title, body }, i) => (
      <section key={id} id={id} className="flex scroll-mt-28 flex-col gap-3 pt-5">
        <h2 className="zb-h3">
          {i + 1}. {title}
        </h2>
        {body}
      </section>
    ))}
    <p className="pt-5 text-ink-500">Last updated: {updated}</p>
  </>
)
