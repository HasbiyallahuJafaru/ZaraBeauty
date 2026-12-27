import { Suspense } from "react"

import { CATALOGUE_ONLY } from "@lib/catalogue"
import { listCategories } from "@lib/data/categories"
import { getLocale } from "@lib/data/locale-actions"
import { listLocales } from "@lib/data/locales"
import { listRegions } from "@lib/data/regions"
import { StoreRegion } from "@medusajs/types"
import { Wordmark } from "@modules/common/components/brand"
import { BagIcon, UserIcon } from "@modules/common/components/icons"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton from "@modules/layout/components/cart-button"
import HeaderShell, { NavLink } from "@modules/layout/components/header-shell"
import Search from "@modules/layout/components/search"
import SideMenu from "@modules/layout/components/side-menu"

export default async function Nav() {
  const [regions, locales, currentLocale, categories] = await Promise.all([
    listRegions().then((regions: StoreRegion[]) => regions),
    listLocales(),
    getLocale(),
    listCategories({ fields: "id,name,handle,parent_category_id" }).catch(
      () => []
    ),
  ])

  const topCategories = (categories ?? [])
    .filter((c) => !c.parent_category_id)
    .slice(0, 4)
    .map((c) => ({ name: c.name, handle: c.handle }))

  return (
    <HeaderShell>
      <nav className="content-container flex h-full w-full items-center justify-between gap-6 text-ink">
        <div className="flex items-center gap-1">
          <SideMenu
            regions={regions}
            locales={locales}
            currentLocale={currentLocale}
            categories={topCategories}
          />
          <LocalizedClientLink
            href="/"
            aria-label="Zarah Beauty Clinic & Spa, home"
            data-testid="nav-store-link"
            className="rounded-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-200"
          >
            <Wordmark />
          </LocalizedClientLink>
        </div>

        <ul className="hidden items-center gap-x-7 text-[13px] font-semibold uppercase tracking-[0.05em] medium:flex">
          <li>
            <NavLink href="/store">Shop all</NavLink>
          </li>
          {topCategories.slice(0, 4).map((c) => (
            <li key={c.handle}>
              <NavLink href={`/categories/${c.handle}`}>{c.name}</NavLink>
            </li>
          ))}
          <li>
            <NavLink href="/treatments">Treatments</NavLink>
          </li>
        </ul>

        <div className="flex items-center gap-1">
          <Search />
          {!CATALOGUE_ONLY && (
            <>
              <LocalizedClientLink
                className="zb-icon-btn hidden small:flex"
                href="/account"
                aria-label="Your account"
                data-testid="nav-account-link"
              >
                <UserIcon size={22} />
              </LocalizedClientLink>
              <Suspense
                fallback={
                  <LocalizedClientLink
                    className="zb-icon-btn"
                    href="/cart"
                    aria-label="Bag"
                    data-testid="nav-cart-link"
                  >
                    <BagIcon size={23} />
                  </LocalizedClientLink>
                }
              >
                <CartButton />
              </Suspense>
            </>
          )}
        </div>
      </nav>
    </HeaderShell>
  )
}
