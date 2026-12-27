import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { ChevronRightIcon } from "@modules/common/components/icons"
import { formatDate } from "@lib/util/format-date"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

type OverviewProps = {
  customer: HttpTypes.StoreCustomer | null
  orders: HttpTypes.StoreOrder[] | null
}

const Stat = ({
  label,
  value,
  href,
  testId,
}: {
  label: string
  value: string | number
  href: string
  testId: string
}) => (
  <LocalizedClientLink
    href={href}
    className="flex flex-col gap-1 rounded-md border border-ink/10 p-4 transition-colors hover:border-ink/30"
  >
    <span className="text-[13px] font-semibold text-ink-500">{label}</span>
    <span className="zb-num text-[26px] font-extrabold text-ink" data-testid={testId} data-value={value}>
      {value}
    </span>
  </LocalizedClientLink>
)

const Overview = ({ customer, orders }: OverviewProps) => {
  const completion = getProfileCompletion(customer)

  return (
    <div data-testid="overview-page-wrapper">
      <div className="mb-6 flex flex-col gap-1 border-b border-ink/10 pb-5">
        <h1 className="zb-display text-[32px]" data-testid="welcome-message" data-value={customer?.first_name}>
          Hello {customer?.first_name}
        </h1>
        <p className="break-all text-[14px] text-ink-500">
          Signed in as{" "}
          <span className="font-semibold text-ink" data-testid="customer-email" data-value={customer?.email}>
            {customer?.email}
          </span>
        </p>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-3">
        <Stat label="Profile complete" value={`${completion}%`} href="/account/profile" testId="customer-profile-completion" />
        <Stat
          label="Saved addresses"
          value={customer?.addresses?.length || 0}
          href="/account/addresses"
          testId="addresses-count"
        />
      </div>

      <div className="mb-3 flex items-center justify-between">
        <h2 className="zb-h3">Recent orders</h2>
        {!!orders?.length && (
          <LocalizedClientLink href="/account/orders" className="text-[13px] font-semibold text-ink-500 hover:text-brand-600">
            View all
          </LocalizedClientLink>
        )}
      </div>
      <ul className="flex flex-col gap-2" data-testid="orders-wrapper">
        {orders && orders.length > 0 ? (
          orders.slice(0, 5).map((order) => (
            <li key={order.id} data-testid="order-wrapper" data-value={order.id}>
              <LocalizedClientLink
                href={`/account/orders/details/${order.id}`}
                className="zb-num flex items-center gap-4 rounded-md border border-ink/10 p-4 text-[14px] transition-colors hover:border-ink/30"
                data-testid="open-order-button"
              >
                <span className="flex-1 font-bold text-ink" data-testid="order-id" data-value={order.display_id}>
                  Order #{order.display_id}
                  <span className="block text-[13px] font-normal text-ink-500" data-testid="order-created-date">
                    {formatDate(order.created_at)}
                  </span>
                </span>
                <span className="font-bold text-ink" data-testid="order-amount">
                  {convertToLocale({ amount: order.total, currency_code: order.currency_code })}
                </span>
                <ChevronRightIcon size={18} className="text-ink-400" />
              </LocalizedClientLink>
            </li>
          ))
        ) : (
          <li className="rounded-md border border-dashed border-ink/15 p-6 text-center text-[14px] text-ink-500" data-testid="no-orders-message">
            No orders yet.{" "}
            <LocalizedClientLink href="/store" className="font-semibold text-ink underline underline-offset-4 hover:text-brand-600">
              Start shopping
            </LocalizedClientLink>
          </li>
        )}
      </ul>
    </div>
  )
}

const getProfileCompletion = (customer: HttpTypes.StoreCustomer | null) => {
  let count = 0

  if (!customer) {
    return 0
  }

  if (customer.email) {
    count++
  }

  if (customer.first_name && customer.last_name) {
    count++
  }

  if (customer.phone) {
    count++
  }

  const billingAddress = customer.addresses?.find(
    (addr) => addr.is_default_billing
  )

  if (billingAddress) {
    count++
  }

  return (count / 4) * 100
}

export default Overview
