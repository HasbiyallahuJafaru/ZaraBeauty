"use client"

import Accordion from "./accordion"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type ProductTabsProps = {
  product: HttpTypes.StoreProduct
}

/*
 * Ingredients and directions come from the product's metadata, set in the
 * admin under Products -> (product) -> Metadata:
 *   ingredients   e.g. "Fenugreek seed, maca root, moringa leaf"
 *   how_to_use    e.g. "Take 2 capsules daily with a meal."
 *   caution       e.g. "Not suitable during pregnancy."
 */
const readMeta = (product: HttpTypes.StoreProduct, key: string) => {
  const value = product.metadata?.[key]
  return typeof value === "string" && value.trim() ? value.trim() : null
}

const ProductTabs = ({ product }: ProductTabsProps) => {
  const ingredients = readMeta(product, "ingredients")
  const howToUse = readMeta(product, "how_to_use")
  const caution = readMeta(product, "caution")

  const tabs = [
    ingredients && {
      label: "Ingredients",
      component: <TextTab text={ingredients} />,
    },
    (howToUse || caution) && {
      label: "How to use",
      component: (
        <div className="py-5 text-[15px] leading-relaxed text-ink-500">
          {howToUse && <p className="whitespace-pre-line">{howToUse}</p>}
          {caution && (
            <p className="mt-4 rounded-large bg-brand-100 p-4 text-ink">
              <span className="font-bold">Please note: </span>
              {caution}
            </p>
          )}
        </div>
      ),
    },
    {
      label: "Delivery & returns",
      component: <ShippingInfoTab />,
    },
  ].filter(Boolean) as { label: string; component: React.ReactNode }[]

  return (
    <div className="w-full">
      <Accordion type="multiple" defaultValue={[tabs[0].label]}>
        {tabs.map((tab) => (
          <Accordion.Item
            key={tab.label}
            title={tab.label}
            headingSize="medium"
            value={tab.label}
          >
            {tab.component}
          </Accordion.Item>
        ))}
      </Accordion>
    </div>
  )
}

const TextTab = ({ text }: { text: string }) => (
  <p className="py-5 whitespace-pre-line text-[15px] leading-relaxed text-ink-500">
    {text}
  </p>
)

// COPY: Review before shipping
const ShippingInfoTab = () => (
  <ul className="flex flex-col gap-4 py-5 text-[15px] leading-relaxed text-ink-500">
    <li>
      <span className="font-bold text-ink">Lagos:</span> 1-2 working days.
    </li>
    <li>
      <span className="font-bold text-ink">Rest of Nigeria:</span> 3-5
      working days.
    </li>
    <li>
      <span className="font-bold text-ink">Pick up at the spa:</span> free,
      we&apos;ll message you when it&apos;s ready.
    </li>
    <li>
      <span className="font-bold text-ink">Changed your mind?</span> Return
      it sealed and unopened within 7 days of delivery. For hygiene reasons we
      can&apos;t take back opened items you no longer want.
    </li>
    <li>
      <span className="font-bold text-ink">Faulty or wrong item?</span> Tell
      us, opened or not, and we&apos;ll put it right. See our{" "}
      <LocalizedClientLink
        href="/returns"
        className="font-semibold text-ink underline underline-offset-4 hover:text-brand-600"
      >
        returns policy
      </LocalizedClientLink>
      .
    </li>
  </ul>
)

export default ProductTabs
