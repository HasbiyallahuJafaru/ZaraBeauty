"use client"

import { Radio, RadioGroup } from "@headlessui/react"
import { getPaymentInfo } from "@lib/constants"
import { startHostedPayment } from "@lib/data/payment"
import { convertToLocale } from "@lib/util/money"
import { getPaymentErrorMessage } from "@lib/util/payment-error"
import { HttpTypes } from "@medusajs/types"
import ErrorMessage from "@modules/checkout/components/error-message"
import StepHeader, {
  optionRowClass,
  stepCardClass,
} from "@modules/checkout/components/step-header"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import RadioDot from "@modules/common/components/radio"
import { Button } from "@modules/common/components/ui"
import { useParams, useSearchParams } from "next/navigation"
import { useState } from "react"

const linkClass = "font-semibold text-ink underline underline-offset-4"

/*
 * Last step: choose a provider and pay. The button opens a fresh payment for
 * the final total and sends the customer to the provider's own page. They come
 * back through /api/payment-return, which confirms the payment.
 */
const Payment = ({
  cart,
  availablePaymentMethods,
}: {
  cart: HttpTypes.StoreCart
  availablePaymentMethods: { id: string }[]
}) => {
  const searchParams = useSearchParams()
  const { countryCode } = useParams<{ countryCode: string }>()
  const [provider, setProvider] = useState(availablePaymentMethods[0]?.id ?? "")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(
    getPaymentErrorMessage(searchParams.get("error"))
  )

  const isOpen = searchParams.get("step") === "payment"
  const ready =
    !!cart.email &&
    !!cart.shipping_address?.address_1 &&
    !!cart.shipping_methods?.length

  const pay = async () => {
    setError(null)
    setIsLoading(true)
    const result = await startHostedPayment(provider, countryCode).catch(
      () => ({
        error:
          "We couldn't reach the shop. Check your connection and try again.",
      })
    )

    if ("error" in result) {
      setError(result.error)
      setIsLoading(false)
      return
    }

    // Keep the button busy: the browser is leaving for the payment page.
    window.location.assign(result.redirectUrl)
  }

  return (
    <section className={stepCardClass}>
      <StepHeader number={3} title="Payment" isOpen={isOpen} isDone={false} />

      {isOpen && !ready && (
        <p className="mt-5 text-[15px] text-ink-500">
          Add your address and choose a delivery option first.
        </p>
      )}

      {isOpen && ready && (
        <div className="mt-6">
          {availablePaymentMethods.length ? (
            <RadioGroup
              value={provider}
              onChange={setProvider}
              aria-label="Payment method"
            >
              {availablePaymentMethods.map(({ id }) => {
                const info = getPaymentInfo(id)
                return (
                  <Radio
                    key={id}
                    value={id}
                    className={optionRowClass(id === provider)}
                    data-testid="payment-option-radio"
                  >
                    <span className="flex items-center gap-4">
                      <RadioDot checked={id === provider} />
                      <span>
                        <span className="block font-bold">
                          {info?.title ?? id}
                        </span>
                        <span className="block text-[14px] text-ink-500">
                          {info?.description}
                        </span>
                      </span>
                    </span>
                    {info?.icon}
                  </Radio>
                )
              })}
            </RadioGroup>
          ) : (
            <p className="text-[15px] text-ink-500">
              Online payment isn&apos;t available right now. Please{" "}
              <LocalizedClientLink href="/contact" className={linkClass}>
                contact us
              </LocalizedClientLink>
              .
            </p>
          )}

          {/*
            COPY: Review before shipping. Keep this box above the pay button:
            terms that limit what we owe must be pointed out before payment
            (Federal Competition and Consumer Protection Act 2018, s.128).
          */}
          <div className="mt-5 rounded-lg bg-brand-100 p-4 text-[14px] leading-relaxed text-ink">
            <p className="font-bold">Before you pay</p>
            <ul className="mt-2 flex list-disc flex-col gap-1.5 pl-5">
              <li>
                Our products are not medicine and results vary. Check the
                ingredients, and ask your doctor first if you are pregnant,
                nursing, unwell or on medication.
              </li>
              <li>
                If you change your mind, we only take back sealed, unopened
                items. Faulty or wrong items are covered separately, opened or not.
              </li>
              <li>
                Delivery times are estimates. Section 9 of our terms limits what
                we pay for some losses. It never limits your legal rights.
              </li>
            </ul>
          </div>
          <p className="mt-5 text-[14px] leading-relaxed text-ink-500">
            You&apos;ll finish paying on a secure page, then come straight back
            here. By placing your order you agree to our{" "}
            <LocalizedClientLink href="/terms" className={linkClass}>
              terms
            </LocalizedClientLink>{" "}
            and{" "}
            <LocalizedClientLink href="/returns" className={linkClass}>
              returns policy
            </LocalizedClientLink>
            . Our{" "}
            <LocalizedClientLink href="/privacy" className={linkClass}>
              privacy policy
            </LocalizedClientLink>{" "}
            explains how we use your details.
          </p>

          <ErrorMessage error={error} data-testid="payment-error-message" />

          <Button
            size="large"
            className="mt-5 w-full"
            onClick={pay}
            isLoading={isLoading}
            disabled={!provider}
            data-testid="submit-order-button"
          >
            Pay{" "}
            {convertToLocale({
              amount: cart.total ?? 0,
              currency_code: cart.currency_code,
            })}
          </Button>
        </div>
      )}
    </section>
  )
}

export default Payment
