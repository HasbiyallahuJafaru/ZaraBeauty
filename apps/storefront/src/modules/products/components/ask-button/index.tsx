import { whatsappLink } from "@lib/util/brand"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/* For products without a price yet: WhatsApp if there is a number, else the contact page. */
const AskButton = ({
  title,
  className,
  children = "Ask about this product",
}: {
  title: string
  className: string
  children?: string
}) => {
  const chat = whatsappLink(`Hi Zarah Beauty, I'd like to ask about the ${title}.`)
  const label = `${children}: ${title}`

  return chat ? (
    <a href={chat} target="_blank" rel="noreferrer" aria-label={label} className={className}>
      {children}
    </a>
  ) : (
    <LocalizedClientLink href="/contact" aria-label={label} className={className}>
      {children}
    </LocalizedClientLink>
  )
}

export default AskButton
