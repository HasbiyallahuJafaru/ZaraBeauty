import React from "react"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import AccountNav from "../components/account-nav"
import { HttpTypes } from "@medusajs/types"

interface AccountLayoutProps {
  customer: HttpTypes.StoreCustomer | null
  children: React.ReactNode
}

const AccountLayout: React.FC<AccountLayoutProps> = ({
  customer,
  children,
}) => {
  return (
    <div className="flex-1 bg-petal-50 py-10 small:py-14" data-testid="account-page">
      <div className="content-container">
        {customer ? (
          <div className="grid grid-cols-1 items-start gap-6 small:grid-cols-[240px_1fr] small:gap-8">
            <AccountNav customer={customer} />
            <div className="min-w-0 rounded-lg border border-ink/10 bg-white p-5 small:p-8">
              {children}
            </div>
          </div>
        ) : (
          <div className="mx-auto w-full max-w-md">{children}</div>
        )}
        <p className="mt-10 text-center text-[14px] text-ink-500">
          Questions about an order?{" "}
          <LocalizedClientLink
            href="/contact"
            className="font-semibold text-ink underline underline-offset-4 hover:text-brand-600"
          >
            Contact us
          </LocalizedClientLink>
        </p>
      </div>
    </div>
  )
}

export default AccountLayout
