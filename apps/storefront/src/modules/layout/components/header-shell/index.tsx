"use client"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { clx } from "@modules/common/components/ui"
import { useParams, usePathname } from "next/navigation"
import React, { useEffect, useState } from "react"

/* Sticky header wrapper. It gains a soft shadow once the page is scrolled. */
export default function HeaderShell({
  children,
}: {
  children: React.ReactNode
}) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      setScrolled(window.scrollY > 8)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      window.removeEventListener("scroll", onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div
      data-scrolled={scrolled}
      className="zb-header group/header sticky inset-x-0 top-0 z-50"
    >
      <header
        className={clx(
          "relative h-[76px] border-b border-ink/10 bg-white text-ink transition-shadow duration-300",
          scrolled && "shadow-[0_8px_24px_-16px_rgba(26,18,22,0.35)]"
        )}
      >
        {children}
      </header>
    </div>
  )
}

/* A nav link that marks itself as the current page. */
export function NavLink({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const { countryCode } = useParams()
  const full = `/${countryCode}${href}`
  const active = pathname === full || pathname.startsWith(`${full}/`)

  return (
    <LocalizedClientLink
      href={href}
      className="zb-nav-link"
      aria-current={active ? "page" : undefined}
    >
      {children}
    </LocalizedClientLink>
  )
}
