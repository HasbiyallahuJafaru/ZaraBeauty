"use client"

/// <reference types="react/canary" />
import { usePathname } from "next/navigation"
import { useLayoutEffect, useRef, ViewTransition } from "react"

/*
 * Plays the fade and sweep between pages (see "Page change" in globals.css).
 * React only starts a view transition when a <ViewTransition> changes, so this
 * invisible one is replaced on every new address. The browser then animates its
 * picture of the whole window, which keeps the old page at the scroll position
 * it was left at. The browser's Back and Forward buttons swap at once, by
 * React's design, so the restored scroll position is not disturbed.
 *
 * React also starts one whenever a late part of a page arrives. Those must not
 * sweep, or the page flickers: `data-sweep` on <html> marks the real ones. It is
 * set while React swaps the pages, before the browser starts the animation.
 */
export default function PageSweep() {
  const path = usePathname()
  const shown = useRef(path)

  useLayoutEffect(() => {
    if (shown.current === path) return
    shown.current = path
    const root = document.documentElement
    root.dataset.sweep = ""
    const end = (e?: AnimationEvent) => {
      if (e && e.animationName !== "zb-page-in") return
      delete root.dataset.sweep
      root.removeEventListener("animationend", end)
      window.clearTimeout(timer)
    }
    root.addEventListener("animationend", end)
    const timer = window.setTimeout(end, 2500) // If nothing was animated.
    return () => end()
  }, [path])

  return (
    <ViewTransition key={path} default="zb-tick">
      <span
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 h-px w-px"
      />
    </ViewTransition>
  )
}
