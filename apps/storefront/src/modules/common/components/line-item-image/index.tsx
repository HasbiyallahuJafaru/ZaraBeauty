import { productImageFor } from "@lib/content/stock-images"
import { HttpTypes } from "@medusajs/types"
import { LogoMark } from "@modules/common/components/brand"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { clx } from "@modules/common/components/ui"
import Image from "next/image"

/* Square product photo for a line in the bag or an order. Size it with className. */
const LineItemImage = ({
  item,
  className,
  onClick,
}: {
  item: HttpTypes.StoreCartLineItem | HttpTypes.StoreOrderLineItem
  className: string
  onClick?: () => void
}) => {
  const src = productImageFor({
    handle: item.product_handle,
    thumbnail: item.thumbnail,
  })

  return (
    <LocalizedClientLink
      href={`/products/${item.product_handle}`}
      onClick={onClick}
      tabIndex={-1}
      aria-hidden="true"
      className={clx(
        "relative block shrink-0 overflow-hidden rounded-md bg-petal-100",
        className
      )}
    >
      {src ? (
        <Image src={src} alt="" fill sizes="96px" className="object-cover" />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center text-ink-400">
          <LogoMark className="h-7 w-7" />
        </span>
      )}
    </LocalizedClientLink>
  )
}

export default LineItemImage
