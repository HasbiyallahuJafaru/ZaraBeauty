import { CATALOGUE_ONLY } from "@lib/catalogue"
import { Metadata } from "next"

import { DECISION_DAYS, REPLY_DAYS } from "@lib/content/policy-terms"
import { brand, whatsappLink } from "@lib/util/brand"
import { STORE_NAME } from "@lib/util/site"
import { ChatIcon, MailIcon, PhoneIcon, StoreIcon } from "@modules/common/components/icons"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { PolicyList, PolicyNotice, PolicyPage, policyLinkClass } from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = {
  title: "Contact us",
  description: `How to contact ${STORE_NAME}.`,
}

const Card = ({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode
  title: string
  children: React.ReactNode
}) => (
  <div className="flex gap-4 rounded-lg border border-ink/10 bg-white p-5">
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-petal-100 text-ink">
      {icon}
    </span>
    <div className="min-w-0">
      <h2 className="font-display text-[25px] font-semibold leading-tight text-ink">{title}</h2>
      <div className="mt-1 break-words text-[15px] text-ink-500">{children}</div>
    </div>
  </div>
)

export default function ContactPage() {
  const wa = whatsappLink()
  const linkClass = "font-semibold text-ink hover:text-brand-600"
  const hasAny = wa || brand.phone || brand.email || brand.address

  return (
    <PolicyPage title="Contact us">
      <p>
        Questions about a product, an order or delivery? Send us a message. We
        aim to reply within {REPLY_DAYS} working days.
      </p>

      {hasAny ? (
        <div className="grid gap-4 xsmall:grid-cols-2">
          {wa && (
            <Card icon={<ChatIcon size={22} />} title="WhatsApp">
              <a href={wa} target="_blank" rel="noopener noreferrer" className={linkClass}>
                {brand.whatsapp}
              </a>
            </Card>
          )}
          {brand.phone && (
            <Card icon={<PhoneIcon size={22} />} title="Phone">
              <a href={`tel:${brand.phone.replace(/\s/g, "")}`} className={linkClass}>
                {brand.phone}
              </a>
            </Card>
          )}
          {brand.email && (
            <Card icon={<MailIcon size={22} />} title="Email">
              <a href={`mailto:${brand.email}`} className={linkClass}>
                {brand.email}
              </a>
            </Card>
          )}
          {brand.address && (
            <Card icon={<StoreIcon size={22} />} title="Visit the spa">
              <p>{brand.address}</p>
              {brand.hours && <p className="mt-1">{brand.hours}</p>}
            </Card>
          )}
        </div>
      ) : (
        <p className="rounded-lg border border-ink/10 bg-petal-50 p-5 text-ink-500" data-testid="policy-placeholder">
          Our contact details will be listed here shortly.
        </p>
      )}

      {/* COPY: Review before shipping */}
      <section className="flex flex-col gap-3 pt-3">
        <h2 className="zb-h3">What to include</h2>
        <PolicyList
          items={[
            "Your name, and your order number if you have one.",
            "What you need, or what went wrong and when.",
            "For a damaged, faulty or wrong item: clear photos of it, the label and the packaging.",
          ]}
        />
        <p>
          Never send us your card number, PIN, password or one-time code. We will
          not ask for them.
        </p>
        <p>
          {!CATALOGUE_ONLY && (
            <>
              You can see your orders in{" "}
              <LocalizedClientLink href="/account/orders" className={policyLinkClass}>
                your account
              </LocalizedClientLink>
              .{" "}
            </>
          )}
          To send something back, read our{" "}
          <LocalizedClientLink href="/returns" className={policyLinkClass}>
            returns policy
          </LocalizedClientLink>{" "}
          first.
        </p>
      </section>

      <PolicyNotice title="If you feel unwell">
        <p>
          Stop using the product and see a doctor, or go to the nearest hospital
          in an emergency. We cannot give urgent medical help by message. Once you
          are safe, tell us what happened and keep the product and its packaging.
        </p>
      </PolicyNotice>

      <section className="flex flex-col gap-3 pt-3">
        <h2 className="zb-h3">Making a complaint</h2>
        <p>
          Tell us what happened and what you would like us to do. We will look into
          it and aim to give you a decision within {DECISION_DAYS} working days of
          having everything we need. If it needs longer, we will tell you why and
          when to expect an answer.
        </p>
        <p>
          A reply that we have received your complaint is not a decision on it. If
          you are not happy with the outcome, you can contact the Federal
          Competition and Consumer Protection Commission (FCCPC).
        </p>
      </section>

      <section className="flex flex-col gap-3 pt-3">
        <h2 className="zb-h3">Before a consultation</h2>
        <p>
          Consultations help you choose products and a routine. They are not a
          medical diagnosis and do not replace your doctor. Share health details
          only if you are happy for us to use them to advise you. Our{" "}
          <LocalizedClientLink href="/privacy" className={policyLinkClass}>
            privacy policy
          </LocalizedClientLink>{" "}
          explains how we handle them.
        </p>
      </section>
    </PolicyPage>
  )
}
