import { getPaymentInfo } from "@lib/constants"
import { formatDate } from "@lib/util/format-date"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

/* Renders nothing when the order has no payment on record. */
const PaymentDetails = ({ order }: { order: HttpTypes.StoreOrder }) => {
  const payment = order.payment_collections?.[0]?.payments?.[0]

  if (!payment) {
    return null
  }

  const info = getPaymentInfo(payment.provider_id)
  const amount = convertToLocale({
    amount: payment.amount,
    currency_code: order.currency_code,
  })

  return (
    <section className="border-t border-ink/10 pt-5">
      <h2 className="text-[15px] font-bold text-ink">Payment</h2>
      <div className="mt-2 flex items-center gap-3 text-[14px] text-ink-500">
        <span className="shrink-0 text-ink">{info?.icon}</span>
        <p>
          <span
            className="block font-semibold text-ink"
            data-testid="payment-method"
          >
            {info?.title || payment.provider_id}
          </span>
          <span className="zb-num" data-testid="payment-amount">
            {payment.captured_at
              ? `${amount} paid on ${formatDate(payment.captured_at)}`
              : `${amount} authorised`}
          </span>
        </p>
      </div>
    </section>
  )
}

export default PaymentDetails
