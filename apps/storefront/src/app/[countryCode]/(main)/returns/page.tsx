import { Metadata } from "next"

import {
  DAMAGE_HOURS,
  DECISION_DAYS,
  FAULTY_MONTHS,
  POLICIES_UPDATED,
  REFUND_DAYS,
  REPLY_DAYS,
} from "@lib/content/policy-terms"
import { getStorePolicies } from "@lib/data/store-policies"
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
  title: "Returns and refunds",
  description: "How to return items and get a refund.",
}

/*
 * COPY: Review before shipping, by a Nigerian lawyer.
 * Two separate promises. Faulty goods are the law (Federal Competition and
 * Consumer Protection Act 2018, s.122 and s.132) and can't be cut back. Change
 * of mind is our own offer, so we set its conditions.
 */
export default async function ReturnsPage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const { current } = await getStorePolicies(countryCode)
  const days = current?.returnWindowDays

  const contactLink = (
    <LocalizedClientLink href="/contact" className={policyLinkClass}>
      Contact us
    </LocalizedClientLink>
  )

  const sections: PolicySection[] = [
    {
      id: "faulty",
      title: "Faulty, damaged or wrong items",
      body: (
        <>
          <p>
            You can return an item within {FAULTY_MONTHS} months of delivery if it
            is faulty, unsafe, damaged when it arrived, out of date, or not what
            you ordered or we described. This applies even if you have opened it.
          </p>
          <p>
            We will replace it or refund what you paid, and we cover the cost of
            the return.
          </p>
          <p>
            Please check your order when it arrives and tell us about damage you
            can see within {DAMAGE_HOURS} hours, with photos. Reporting later does
            not end your rights, but it can make it harder to work out what
            happened.
          </p>
        </>
      ),
    },
    {
      id: "change-of-mind",
      title: "If you change your mind",
      body: days ? (
        <>
          <p>
            We also accept returns of items you no longer want. Tell us within{" "}
            {days} days of delivery. The item must be:
          </p>
          <PolicyList
            items={[
              "unopened and unused, with every seal intact;",
              "in its original packaging and fit to sell again; and",
              "returned with your order number.",
            ]}
          />
          <p>
            {current.freeReturns
              ? "We cover the cost of sending it back."
              : "You pay the cost of sending it back, and the original delivery fee is not refunded."}{" "}
            Please pack it well. It stays your responsibility until it reaches us.
          </p>
          <p>
            For hygiene and safety, we cannot accept skincare or body care that
            has been opened, unless section 1 applies.
          </p>
        </>
      ) : (
        <p>
          {contactLink} before sending anything back, and we will tell you if we
          can accept it.
        </p>
      ),
    },
    {
      // Results and reactions are not refund grounds on their own; a real
      // defect always is, so the last sentence has to stay.
      id: "results",
      title: "Results and reactions",
      body: (
        <>
          <p>
            Results vary from person to person. Not seeing the result you hoped
            for does not, by itself, mean a product is faulty.
          </p>
          <p>
            If you feel unwell or your skin reacts, stop using the product and get
            medical help first. Then tell us and keep the product and its
            packaging, so we can check the batch. If we find that the product was
            faulty, section 1 applies.
          </p>
        </>
      ),
    },
    {
      id: "how",
      title: "How to return an item",
      body: (
        <>
          <p>
            {contactLink} before sending anything back. Tell us your order number,
            what is wrong and when you noticed, and add clear photos of the item,
            its label and batch number, and the packaging.
          </p>
          <p>
            We aim to reply within {REPLY_DAYS} working days and explain how to
            return it. A parcel sent without telling us first may take longer to
            deal with.
          </p>
        </>
      ),
    },
    {
      id: "decision",
      title: "Checking your return",
      body: (
        <>
          <p>
            We check each return and may ask you questions or ask our supplier to
            look at the item. We aim to decide within {DECISION_DAYS} working days
            of receiving the item and the details we need. If a check needs
            longer, we will tell you why and when to expect an answer.
          </p>
          <p>
            We may refuse a return if the item was damaged, misused, mixed or
            badly stored after delivery, was not bought from us, or does not meet
            the conditions above. We will explain our reasons.
          </p>
        </>
      ),
    },
    {
      id: "refunds",
      title: "Refunds",
      body: (
        <>
          <p>
            We send approved refunds within {REFUND_DAYS} working days, to the
            payment method you used where possible. Your bank may then take a few
            more days to show the money.
          </p>
          <p>
            For a faulty or wrong item we refund its price and the delivery fee
            you paid for it. For a change of mind we refund the price of the
            item.
          </p>
          <p>
            A replacement or refund offered as goodwill does not mean we accept
            that the item was faulty.
          </p>
        </>
      ),
    },
    {
      id: "rights",
      title: "Your legal rights",
      body: (
        <p>
          This policy adds to your rights under Nigerian law and does not replace
          them. If you are not happy with our decision, you can ask us to look at
          it again, or contact the Federal Competition and Consumer Protection
          Commission (FCCPC). To cancel an order that has not arrived yet, see
          our{" "}
          <LocalizedClientLink href="/terms" className={policyLinkClass}>
            terms and conditions
          </LocalizedClientLink>
          .
        </p>
      ),
    },
  ]

  return (
    <PolicyPage title="Returns and refunds">
      <PolicyNotice title="In short">
        <PolicyList
          items={[
            `Faulty, damaged or wrong item: tell us within ${FAULTY_MONTHS} months. We replace or refund it and pay for the return.`,
            ...(days
              ? [
                  `Changed your mind: tell us within ${days} days of delivery. The item must be sealed and unopened.`,
                ]
              : []),
            "Contact us before you send anything back.",
          ]}
        />
      </PolicyNotice>
      <PolicySections updated={POLICIES_UPDATED} sections={sections} />
    </PolicyPage>
  )
}
