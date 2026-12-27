"use client"

import useToggleState from "@lib/hooks/use-toggle-state"
import { SearchIcon } from "@modules/common/components/icons"
import dynamic from "next/dynamic"
import Link from "next/link"
import { useParams } from "next/navigation"
import SearchDrawer from "./drawer"

const loadPanel = () => import("./panel")
const Panel = dynamic(loadPanel, { ssr: false })

const Search = () => {
  const { state: isOpen, open, close } = useToggleState()
  const { countryCode } = useParams<{ countryCode: string }>()

  return (
    <>
      {/* A real link so search works without JavaScript; with JS it opens the drawer instead. */}
      <Link
        href={`/${countryCode}/search`}
        onClick={(event) => {
          event.preventDefault()
          open()
        }}
        onPointerEnter={loadPanel}
        onFocus={loadPanel}
        aria-label="Search products"
        className="zb-icon-btn"
        data-testid="nav-search-button"
      >
        <SearchIcon size={22} />
      </Link>

      <SearchDrawer isOpen={isOpen} close={close}>
        <Panel onNavigate={close} />
      </SearchDrawer>
    </>
  )
}

export default Search
