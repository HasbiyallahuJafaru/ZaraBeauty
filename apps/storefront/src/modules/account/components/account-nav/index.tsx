"use client"

import { clx } from "@modules/common/components/ui"
import { useParams, usePathname } from "next/navigation"

import { signout } from "@lib/data/customer"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const links = [
  { href: "/account", label: "Overview", testId: "overview-link" },
  { href: "/account/orders", label: "Orders", testId: "orders-link" },
  { href: "/account/addresses", label: "Addresses", testId: "addresses-link" },
  { href: "/account/profile", label: "Profile", testId: "profile-link" },
]

const AccountNav = ({
  customer,
}: {
  customer: HttpTypes.StoreCustomer | null
}) => {
  const route = usePathname()
  const { countryCode } = useParams() as { countryCode: string }
  const current = route.slice(`/${countryCode}`.length) || "/"

  return (
    <nav
      aria-label="Account"
      className="rounded-lg border border-ink/10 bg-white p-2"
      data-testid="account-nav"
    >
      <p className="px-3 pb-2 pt-3 text-[15px] font-bold text-ink">
        Hello{customer?.first_name ? `, ${customer.first_name}` : ""}
      </p>
      <ul className="flex gap-1 overflow-x-auto no-scrollbar small:flex-col">
        {links.map((l) => {
          const active =
            current === l.href ||
            (l.href !== "/account" && current.startsWith(`${l.href}/`))
          return (
            <li key={l.href} className="shrink-0">
              <LocalizedClientLink
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={clx(
                  "block rounded-md px-3 py-2.5 text-[14px] font-semibold transition-colors",
                  active ? "bg-petal-100 text-ink" : "text-ink-500 hover:bg-petal-50 hover:text-ink"
                )}
                data-testid={l.testId}
              >
                {l.label}
              </LocalizedClientLink>
            </li>
          )
        })}
        <li className="shrink-0 small:mt-1 small:border-t small:border-ink/10 small:pt-1">
          <button
            type="button"
            onClick={() => signout(countryCode)}
            className="block w-full rounded-md px-3 py-2.5 text-left text-[14px] font-semibold text-ink-500 transition-colors hover:bg-petal-50 hover:text-ink"
            data-testid="logout-button"
          >
            Log out
          </button>
        </li>
      </ul>
    </nav>
  )
}

export default AccountNav
