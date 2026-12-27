import { Metadata } from "next"

import {
  DECISION_DAYS,
  PICKUP_DAYS,
  POLICIES_UPDATED,
  REPLY_DAYS,
} from "@lib/content/policy-terms"
import { brand } from "@lib/util/brand"
import { STORE_NAME } from "@lib/util/site"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import {
  policyLinkClass,
  PolicyList,
  PolicyNotice,
  PolicyPage,
  PolicySection,
  PolicySections,
} from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = {
  title: "Terms and conditions",
  description: `Terms that apply to purchases from ${STORE_NAME}.`,
}

const returnsLink = (
  <LocalizedClientLink href="/returns" className={policyLinkClass}>
    returns policy
  </LocalizedClientLink>
)

/*
 * COPY: Review before shipping, by a Nigerian lawyer.
 * Section numbers cited below are from the Federal Competition and Consumer
 * Protection Act 2018 (FCCPA). The checkout notice refers to "Section 9", so
 * keep liability at number 9 or change both.
 */
const sections: PolicySection[] = [
  {
    id: "about",
    title: "About these terms",
    body: (
      <>
        <p>
          These terms are between you and {brand.legalName || STORE_NAME}{" "}
          (&quot;we&quot;, &quot;us&quot;). They cover this website and
          everything you buy on it, together with our {returnsLink}.
        </p>
        <p>
          They do not cover treatments at the spa. Those are agreed with you
          separately, in person.
        </p>
        <p>
          You must be 18 or older to order. Please give us correct details, and
          keep your account password private.
        </p>
      </>
    ),
  },
  {
    // The order is an offer; the contract forms on dispatch.
    id: "orders",
    title: "Placing an order",
    body: (
      <>
        <p>
          Your order is a request to buy. The confirmation you see after paying
          shows that we have received your order and payment. We accept the order,
          and a contract begins, when we send it out or tell you it is ready to
          pick up.
        </p>
        <p>We may turn down or cancel an order before then if:</p>
        <PolicyList
          items={[
            "the item is out of stock or has been withdrawn;",
            "the price or description had a clear mistake;",
            "we cannot deliver to your address;",
            "the payment is not confirmed, or looks fraudulent; or",
            "we have good reason to think the product may not be safe for you.",
          ]}
        />
        <p>If we cancel, we refund everything you paid for that order.</p>
      </>
    ),
  },
  {
    id: "prices",
    title: "Prices and payment",
    body: (
      <>
        <p>
          Prices are in naira. The full cost, including delivery, is shown
          before you pay. Prices can change, but not for an order you have
          already paid for. If we find a pricing mistake, we will ask whether you
          want to pay the correct price or cancel for a full refund.
        </p>
        <p>
          Payments are taken by our payment providers on their own secure pages.
          We do not see or keep your full card details.
        </p>
      </>
    ),
  },
  {
    id: "delivery",
    title: "Delivery and pick-up",
    body: (
      <>
        <p>
          Delivery times are honest estimates, not guarantees. Traffic, weather,
          couriers, strikes and security problems can cause delays. If we know
          about a delay, we will tell you. If your order is seriously late, you
          can keep waiting or cancel for a full refund.
        </p>
        <p>
          Your order is our responsibility until it reaches you, or someone you
          chose to receive it. After that, it is yours to look after.
        </p>
        <p>
          Please check your address and phone number. If a delivery fails because
          they were wrong or nobody was available, we may ask you to pay the
          cost of sending it again.
        </p>
        <p>
          We hold pick-up orders for {PICKUP_DAYS} days after telling you they
          are ready. If you have not collected by then, we will contact you
          before cancelling and refunding the order.
        </p>
      </>
    ),
  },
  {
    // FCCPA s.120: right to cancel, subject to a reasonable charge, and no
    // charge on death or hospitalisation.
    id: "cancelling",
    title: "Cancelling an order",
    body: (
      <>
        <p>
          You can cancel at no charge until we send your order out. After that,
          you can still cancel before it is delivered, but we may keep a fair
          amount for costs we have already paid, such as the courier.
        </p>
        <p>
          We make no charge if you cancel because the person the order was for
          has died or is in hospital.
        </p>
        <p>After delivery, our {returnsLink} applies.</p>
      </>
    ),
  },
  {
    id: "products",
    title: "Using our products safely",
    body: (
      <>
        <p>
          Our products support general wellness and body care. They are not
          medicine, and they are not meant to diagnose, treat, cure or prevent
          any disease. Herbal and natural products can still cause reactions or
          affect how medicines work.
        </p>
        <p>Before and while using a product, please:</p>
        <PolicyList
          items={[
            "read the label, ingredients, directions and warnings;",
            "speak to a doctor or pharmacist first if you are pregnant, nursing, trying for a baby, unwell, on medication or preparing for surgery;",
            "do not use it if you are allergic to any ingredient, and try body care on a small patch of skin first;",
            "keep to the stated amount, and keep it away from children; and",
            "stop and get medical help if you feel unwell, then tell us.",
          ]}
        />
        <p>
          Every body is different. We do not promise a particular result, or
          that one will come within a set time.
        </p>
      </>
    ),
  },
  {
    id: "advice",
    title: "Consultations and advice",
    body: (
      <p>
        Consultations booked through this website, and advice we give by message,
        help you choose products and a routine. They are not a medical diagnosis
        and do not replace your doctor. Our advice relies on what you tell us, so
        please mention any health condition, allergy, pregnancy or medicine. The
        decision to buy or use a product is yours. Never stop or delay medical
        treatment because of something you read here or we suggested.
      </p>
    ),
  },
  {
    id: "website",
    title: "Using this website",
    body: (
      <>
        <p>
          Please do not misuse the site, try to break into it, place false orders
          or copy our text, pictures and designs for business use without written
          permission. We may close an account that does.
        </p>
        <p>
          We try to keep the site correct and working, but cannot promise it will
          never be down or contain a mistake. We are not responsible for other
          websites we link to.
        </p>
      </>
    ),
  },
  {
    // Must not be widened. FCCPA s.129 voids limits on gross negligence and on
    // consumer rights; s.136(5) and s.137-139 bar limits for defective goods;
    // s.144(2) bars limits on reasonable care in services.
    id: "liability",
    title: "What we are and are not responsible for",
    body: (
      <PolicyNotice title="Please read this part carefully">
        <p>As far as the law allows, we are not responsible for loss caused by:</p>
        <PolicyList
          items={[
            "using a product against its label, directions or warnings;",
            "a condition, allergy or medicine you knew about and did not tell us when we asked;",
            "changing, mixing or badly storing a product after delivery;",
            "events we could not reasonably control, such as strikes, floods, unrest, or network and bank failures; or",
            "using a product to run a business, including lost profit.",
          ]}
        />
        <p>
          For any other loss, such as loss from a delay or a fault on this
          website, the most we will pay is the amount you paid for the order it
          relates to.
        </p>
        <p>
          <strong>These limits never apply to</strong> harm caused by faulty
          goods or services, our failure to take reasonable care in a service,
          our gross negligence or fraud, your right to return faulty goods, or
          anything else the law does not let us limit.
        </p>
      </PolicyNotice>
    ),
  },
  {
    // FCCPA s.146: customers may go straight to the FCCPC or a court, so this
    // is a request and never a condition.
    id: "problems",
    title: "If something goes wrong",
    body: (
      <>
        <p>
          Please{" "}
          <LocalizedClientLink href="/contact" className={policyLinkClass}>
            contact us
          </LocalizedClientLink>{" "}
          first and give us a fair chance to look into it. We aim to reply within{" "}
          {REPLY_DAYS} working days, and to give you a decision within{" "}
          {DECISION_DAYS} working days of having everything we need. If we need
          longer, we will tell you why and when to expect an answer.
        </p>
        <p>
          Looking into a complaint, or offering a refund or replacement as a
          gesture of goodwill, does not mean we accept we were at fault.
        </p>
        <p>
          If we cannot agree, we would like to try mediation before court. You
          are always free to go to the Federal Competition and Consumer
          Protection Commission (FCCPC) or a court instead.
        </p>
      </>
    ),
  },
  {
    id: "law",
    title: "The law and changes to these terms",
    body: (
      <>
        <p>
          Nigerian law applies to these terms. Disputes go to the courts of Lagos
          State, unless the law lets you use another court.
        </p>
        <p>
          We may update these terms. The version on this page on the day you
          order is the one that applies to that order. If a court finds one part
          invalid, the rest still applies. If we choose not to enforce a term
          once, we can still enforce it later.
        </p>
        <p>Nothing here takes away rights you have under Nigerian law.</p>
      </>
    ),
  },
]

export default function TermsPage() {
  return (
    <PolicyPage title="Terms and conditions">
      <p>
        Please read these terms before you order. By placing an order, you agree
        to them.
      </p>
      <PolicyNotice title="The main points">
        <PolicyList
          items={[
            "Our products are not medicine, and results vary from person to person.",
            "Tell us and your doctor about health conditions, allergies, pregnancy and medicines first.",
            "Delivery times are estimates.",
            "If you simply change your mind, we only take back sealed, unopened items. Faulty and wrong items are covered separately, opened or not.",
            "Section 9 limits what we pay for some kinds of loss. It does not limit your rights under the law.",
          ]}
        />
      </PolicyNotice>
      <PolicySections updated={POLICIES_UPDATED} sections={sections} />
    </PolicyPage>
  )
}
