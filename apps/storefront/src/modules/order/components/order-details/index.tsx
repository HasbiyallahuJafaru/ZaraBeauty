import { formatDate } from "@lib/util/format-date"
import { orderStatusLabel, paymentStatusLabel } from "@lib/util/order-status"
import { HttpTypes } from "@medusajs/types"
import { clx } from "@modules/common/components/ui"

const Fact = ({
  label,
  value,
  testId,
}: {
  label: string
  value: React.ReactNode
  testId: string
}) => (
  <div className="min-w-0">
    <dt className="text-[13px] font-semibold text-ink-500">{label}</dt>
    <dd
      className="zb-num break-words text-[15px] font-bold text-ink"
      data-testid={testId}
    >
      {value}
    </dd>
  </div>
)

/* Order number, date, email, and (in the account) where the order is up to. */
const OrderDetails = ({
  order,
  showStatus,
}: {
  order: HttpTypes.StoreOrder
  showStatus?: boolean
}) => {
  const payment = paymentStatusLabel(order.payment_status)

  return (
    <dl
      className={clx(
        "grid grid-cols-2 gap-x-6 gap-y-4",
        showStatus ? "medium:grid-cols-4" : "small:grid-cols-3"
      )}
    >
      <Fact
        label="Order number"
        value={`#${order.display_id}`}
        testId="order-id"
      />
      <Fact
        label="Date"
        value={formatDate(order.created_at)}
        testId="order-date"
      />
      {showStatus ? (
        <>
          <Fact
            label="Order status"
            value={orderStatusLabel(order)}
            testId="order-status"
          />
          {payment && (
            <Fact
              label="Payment"
              value={payment}
              testId="order-payment-status"
            />
          )}
        </>
      ) : (
        <div className="col-span-2 min-w-0 small:col-span-1">
          <Fact label="Email" value={order.email} testId="order-email" />
        </div>
      )}
    </dl>
  )
}

export default OrderDetails
