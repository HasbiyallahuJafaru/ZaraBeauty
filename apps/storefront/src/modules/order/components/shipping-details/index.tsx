import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"
import AddressLines from "@modules/common/components/address-lines"

const labelClass = "text-[13px] font-semibold text-ink-500"
const valueClass = "mt-0.5 text-[15px] leading-relaxed text-ink"

const ShippingDetails = ({ order }: { order: HttpTypes.StoreOrder }) => {
  const method = order.shipping_methods?.[0]

  return (
    <div className="mt-4 grid grid-cols-1 gap-5 small:grid-cols-2">
      {method && (
        <div
          className="small:col-span-2"
          data-testid="shipping-method-summary"
        >
          <h3 className={labelClass}>Method</h3>
          <p className={`zb-num ${valueClass}`}>
            {method.name}
            {" · "}
            {method.total
              ? convertToLocale({
                  amount: method.total,
                  currency_code: order.currency_code,
                })
              : "Free"}
          </p>
        </div>
      )}
      {order.shipping_address && (
        <div className="min-w-0" data-testid="shipping-address-summary">
          <h3 className={labelClass}>Address</h3>
          <p className={valueClass}>
            <AddressLines address={order.shipping_address} />
          </p>
        </div>
      )}
      <div className="min-w-0" data-testid="shipping-contact-summary">
        <h3 className={labelClass}>Contact</h3>
        <p className={`${valueClass} break-words`}>
          {order.shipping_address?.phone && (
            <span className="block">{order.shipping_address.phone}</span>
          )}
          {order.email}
        </p>
      </div>
    </div>
  )
}

export default ShippingDetails
