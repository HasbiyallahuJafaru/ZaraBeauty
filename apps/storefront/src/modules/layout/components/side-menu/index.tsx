"use client"

import { CATALOGUE_ONLY } from "@lib/catalogue"
import { Popover, PopoverPanel, Transition } from "@headlessui/react"
import useToggleState from "@lib/hooks/use-toggle-state"
import { HttpTypes } from "@medusajs/types"
import { Wordmark } from "@modules/common/components/brand"
import {
  BagIcon,
  ChevronRightIcon,
  CloseIcon,
  UserIcon,
} from "@modules/common/components/icons"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Fragment } from "react"
import CountrySelect from "../country-select"
import LanguageSelect from "../language-select"
import { Locale } from "@lib/data/locales"

type SideMenuProps = {
  regions: HttpTypes.StoreRegion[] | null
  locales: Locale[] | null
  currentLocale: string | null
  categories?: { name: string; handle: string }[]
}

const rowClass =
  "flex items-center justify-between border-b border-ink/10 py-4 font-display text-[24px] font-semibold transition-colors hover:text-brand-600"

const SideMenu = ({
  regions,
  locales,
  currentLocale,
  categories = [],
}: SideMenuProps) => {
  const countryToggleState = useToggleState()
  const languageToggleState = useToggleState()
  // Nigeria-only today: no point offering a country picker with one choice.
  const hasCountryChoice =
    (regions ?? []).flatMap((r) => r.countries ?? []).length > 1

  return (
    <Popover className="flex h-full items-center">
      {({ open, close }) => (
        <>
          <Popover.Button
            data-testid="nav-menu-button"
            className="zb-icon-btn medium:hidden"
          >
            <span aria-hidden="true" className="flex flex-col gap-[5px]">
              <span className="block h-[1.8px] w-5 rounded-full bg-current" />
              <span className="block h-[1.8px] w-5 rounded-full bg-current" />
              <span className="block h-[1.8px] w-3.5 rounded-full bg-current" />
            </span>
            <span className="sr-only">Menu</span>
          </Popover.Button>

          {open && (
            <div
              className="fixed inset-0 z-[50] bg-ink/40"
              onClick={close}
              data-testid="side-menu-backdrop"
            />
          )}

          <Transition
            show={open}
            as={Fragment}
            enter="transition ease-out duration-200"
            enterFrom="-translate-x-full"
            enterTo="translate-x-0"
            leave="transition ease-in duration-150"
            leaveFrom="translate-x-0"
            leaveTo="-translate-x-full"
          >
            <PopoverPanel
              data-testid="nav-menu-popup"
              className="fixed left-0 top-0 z-[51] flex h-[100dvh] w-[min(88vw,380px)] flex-col bg-white text-ink shadow-lift"
            >
              <div className="flex items-center justify-between bg-blush px-5 py-4">
                <Wordmark />
                <button
                  data-testid="close-menu-button"
                  onClick={close}
                  aria-label="Close menu"
                  className="zb-icon-btn -mr-2 hover:bg-white"
                >
                  <CloseIcon size={22} />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto px-5">
                <ul>
                  <li>
                    <LocalizedClientLink href="/store" onClick={close} className={rowClass} data-testid="shop all-link">
                      Shop all <ChevronRightIcon size={18} />
                    </LocalizedClientLink>
                  </li>
                  {categories.map((c) => (
                    <li key={c.handle}>
                      <LocalizedClientLink
                        href={`/categories/${c.handle}`}
                        onClick={close}
                        className={rowClass}
                      >
                        {c.name} <ChevronRightIcon size={18} />
                      </LocalizedClientLink>
                    </li>
                  ))}
                  <li>
                    <LocalizedClientLink href="/treatments" onClick={close} className={rowClass}>
                      Treatments <ChevronRightIcon size={18} />
                    </LocalizedClientLink>
                  </li>
                  <li>
                    <LocalizedClientLink href="/contact" onClick={close} className={rowClass}>
                      Contact us <ChevronRightIcon size={18} />
                    </LocalizedClientLink>
                  </li>
                </ul>

                {!CATALOGUE_ONLY && (
                  <div className="grid grid-cols-2 gap-3 py-6">
                    <LocalizedClientLink
                      href="/account"
                      onClick={close}
                      className="zb-btn-ghost zb-btn-sm h-11 px-3"
                      data-testid="account-link"
                    >
                      <UserIcon size={18} /> Account
                    </LocalizedClientLink>
                    <LocalizedClientLink
                      href="/cart"
                      onClick={close}
                      className="zb-btn-ghost zb-btn-sm h-11 px-3"
                      data-testid="bag-link"
                    >
                      <BagIcon size={18} /> Bag
                    </LocalizedClientLink>
                  </div>
                )}
              </nav>

              {(!!locales?.length || hasCountryChoice) && (
                <div className="flex flex-col gap-4 border-t border-ink/10 px-5 py-5 text-[13px]">
                  {!!locales?.length && (
                    <div
                      onMouseEnter={languageToggleState.open}
                      onMouseLeave={languageToggleState.close}
                    >
                      <LanguageSelect
                        toggleState={languageToggleState}
                        locales={locales}
                        currentLocale={currentLocale}
                      />
                    </div>
                  )}
                  {hasCountryChoice && regions && (
                    <div
                      onMouseEnter={countryToggleState.open}
                      onMouseLeave={countryToggleState.close}
                    >
                      <CountrySelect
                        toggleState={countryToggleState}
                        regions={regions}
                      />
                    </div>
                  )}
                </div>
              )}
            </PopoverPanel>
          </Transition>
        </>
      )}
    </Popover>
  )
}

export default SideMenu
