import { Metadata } from "next"

import {
  MESSAGE_MONTHS,
  POLICIES_UPDATED,
  PRIVACY_DAYS,
  RECORD_YEARS,
} from "@lib/content/policy-terms"
import { brand } from "@lib/util/brand"
import { STORE_NAME } from "@lib/util/site"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CookieSettingsButton from "@modules/layout/components/cookie-notice/settings-button"
import {
  policyLinkClass,
  PolicyList,
  PolicyPage,
  PolicySection,
  PolicySections,
} from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = {
  title: "Privacy policy",
  description: `How ${STORE_NAME} collects and uses personal data.`,
}

const contactLink = (
  <LocalizedClientLink href="/contact" className={policyLinkClass}>
    contact page
  </LocalizedClientLink>
)

/*
 * COPY: Review before shipping, by a Nigerian lawyer.
 * Covers what section 27 of the Nigeria Data Protection Act 2023 says must be
 * here: who we are, why and on what basis, who receives data, rights, how long
 * we keep it, complaints and automated decisions. If the shop starts using
 * analytics, ads or email marketing, update "Cookies" and "What we use it for"
 * first, and ask for consent.
 */
const sections: PolicySection[] = [
  {
    id: "who",
    title: "Who we are",
    body: (
      <p>
        {brand.legalName || STORE_NAME} decides how the personal data collected
        on this website is used.
        {brand.address && ` Our address is ${brand.address}.`} To reach us about
        your data, use the details on our {contactLink}.
      </p>
    ),
  },
  {
    id: "collect",
    title: "What we collect",
    body: (
      <>
        <PolicyList
          items={[
            "Your name, email address, phone number and delivery address.",
            "What you order, your returns, and messages you send us.",
            "Your account details, if you create one. Passwords are stored in a scrambled form we cannot read.",
            "Whether a payment went through, and its reference. Our payment providers collect your card or bank details; we do not receive your full card number or PIN.",
            "Basic technical data, such as your IP address, used to run and protect the site.",
          ]}
        />
        <p>
          You give us most of this yourself. If someone else, or a shopping
          assistant app, orders for you, we get your details from them. Without
          the details marked as required, we cannot take or deliver an order.
        </p>
      </>
    ),
  },
  {
    // Sensitive personal data: NDPA s.30 needs consent.
    id: "health",
    title: "Health information",
    body: (
      <p>
        You do not need to give health information to shop here. If you ask for
        advice, you may choose to tell us about a condition, allergy, pregnancy or
        medicine. We will ask for your consent, use it only to advise you and
        keep you safe, and limit who sees it. You can withdraw your consent at any
        time, though we may then be unable to advise you.
      </p>
    ),
  },
  {
    id: "use",
    title: "What we use it for",
    body: (
      <>
        <p>Nigerian law requires a reason for each use. Ours are:</p>
        <PolicyList
          items={[
            <>
              <strong>To carry out our contract with you:</strong> taking payment,
              delivering, handling returns and running your account.
            </>,
            <>
              <strong>To follow the law:</strong> tax and accounting records,
              product safety and requests from authorities.
            </>,
            <>
              <strong>For our legitimate interests:</strong> answering questions,
              preventing fraud, keeping the site secure, improving our service,
              and making or defending legal claims.
            </>,
            <>
              <strong>With your consent:</strong> health information, and
              marketing messages if you ask for them. You can stop these at any
              time.
            </>,
          ]}
        />
        <p>
          We do not sell your data, and we do not make automated decisions about
          you that have legal or similarly serious effects.
        </p>
      </>
    ),
  },
  {
    id: "share",
    title: "Who we share it with",
    body: (
      <>
        <p>We share only what each one needs:</p>
        <PolicyList
          items={[
            "payment providers, to take payments and send refunds;",
            "couriers, to deliver your order;",
            "companies that host our website, database and files;",
            "messaging services such as WhatsApp, if you contact us there. Their own privacy policies also apply;",
            "our lawyers, accountants and insurers, when we need their help; and",
            "courts, regulators and the police, when the law requires or allows it.",
          ]}
        />
      </>
    ),
  },
  {
    id: "abroad",
    title: "Data outside Nigeria",
    body: (
      <p>
        Some of the companies that run our website store data outside Nigeria,
        including in Europe. We send data abroad only where the law allows it: for
        example, where the data stays properly protected, or where it is needed to
        carry out your order.
      </p>
    ),
  },
  {
    id: "keep",
    title: "How long we keep it",
    body: (
      <>
        <PolicyList
          items={[
            `Orders, payments and returns: up to ${RECORD_YEARS} years, for tax, accounting and legal claims.`,
            "Account details: until you ask us to close your account.",
            `Messages that do not lead to an order, including health information in them: up to ${MESSAGE_MONTHS} months.`,
          ]}
        />
        <p>
          We may keep something longer if a complaint, legal claim or the law
          requires it. After that, we delete it or remove anything that identifies
          you.
        </p>
      </>
    ),
  },
  {
    id: "cookies",
    title: "Cookies",
    body: (
      <>
        <p>
          Cookies are small files saved by your browser. Necessary cookies are
          always on, because the shop cannot work without them. They:
        </p>
        <PolicyList
          items={[
            "remember your bag and keep you signed in, for up to 7 days;",
            "hold your sign-up details for up to a day while you confirm your email;",
            "keep pages up to date; and",
            "remember your cookie choice for about 6 months.",
          ]}
        />
        <p>
          Optional cookies would count visits so we can improve the shop. We do
          not use any today. We will only do so for people who accept them, and
          we do not use advertising cookies. If you decline, the shop works just
          the same.
        </p>
        <p>
          You can change your mind at any time:{" "}
          <CookieSettingsButton className={policyLinkClass} />. You can also delete
          cookies in your browser, which empties your bag and signs you out.
        </p>
      </>
    ),
  },
  {
    id: "security",
    title: "Keeping it safe",
    body: (
      <p>
        We use reasonable technical and organisational measures to protect your
        data. No website is completely secure, so please use a strong password and
        never send us your card details, PIN or one-time code. If a breach is
        likely to put you at high risk, we will tell you and the regulator as the
        law requires.
      </p>
    ),
  },
  {
    id: "rights",
    title: "Your rights",
    body: (
      <>
        <p>You can ask us to:</p>
        <PolicyList
          items={[
            "confirm what data we hold about you and give you a copy;",
            "correct it, or delete it when we no longer have a reason to keep it;",
            "limit how we use it, or stop using it for a reason you object to; and",
            "stop marketing, or anything else you agreed to.",
          ]}
        />
        <p>
          Contact us through our {contactLink}. We may need to check who you are.
          We aim to answer within {PRIVACY_DAYS} days, and will tell you if a
          request needs longer. If the law allows us to refuse, we will explain
          why.
        </p>
        <p>
          You can also complain to the Nigeria Data Protection Commission (NDPC)
          at any time.
        </p>
      </>
    ),
  },
  {
    id: "children",
    title: "Children and changes",
    body: (
      <>
        <p>
          This shop is for people aged 18 and over. If you think a child has given
          us their data, tell us and we will delete it.
        </p>
        <p>
          We may update this policy. The date below shows the latest version. If a
          change matters to how we use data we already hold, we will take
          reasonable steps to tell you.
        </p>
      </>
    ),
  },
]

export default function PrivacyPage() {
  return (
    <PolicyPage title="Privacy policy">
      <p>
        This page explains what personal data we collect when you use this
        website, why, who sees it and what you can ask us to do with it.
      </p>
      <PolicySections updated={POLICIES_UPDATED} sections={sections} />
    </PolicyPage>
  )
}
