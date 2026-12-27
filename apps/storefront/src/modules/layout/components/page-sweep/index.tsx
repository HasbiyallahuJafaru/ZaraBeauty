"use client"

/// <reference types="react/canary" />
import { usePathname } from "next/navigation"
import { ViewTransition } from "react"

/*
 * Plays the fade and sweep between pages (see "Page change" in globals.css).
 * React only starts a view transition when a <ViewTransition> changes, so this
 * invisible one is replaced on every new address. The browser then animates its
 * picture of the whole window, which keeps the old page at the scroll position
 * it was left at. The browser's Back and Forward buttons swap at once, by
 * React's design, so the restored scroll position is not disturbed.
 */
export default function PageSweep() {
  return (
    <ViewTransition key={usePathname()} default="zb-tick">
      <span
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 h-px w-px"
      />
    </ViewTransition>
  )
}
