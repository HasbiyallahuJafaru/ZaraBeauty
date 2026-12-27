import Link from "next/link"

import { LogoMark } from "@modules/common/components/brand"

/* Shared by every not-found page. Plain "/" links: the middleware adds the country. */
const NotFoundMessage = ({
  message = "The page you're looking for has moved or no longer exists.",
}: {
  message?: string
}) => (
  <div className="bg-petal-50">
    <div className="content-container flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <LogoMark className="mb-5 h-12 w-12 text-brand-500" />
      <p className="zb-eyebrow">Error 404</p>
      <h1 className="zb-display mt-2 text-[46px] leading-[1.05] small:text-[64px]">Page not found</h1>
      <p className="mt-3 max-w-md text-[15px] text-ink-500">{message}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className="zb-btn-primary">
          Back to home
        </Link>
        <Link href="/store" className="zb-btn-ghost">
          Shop all
        </Link>
      </div>
    </div>
  </div>
)

export default NotFoundMessage
