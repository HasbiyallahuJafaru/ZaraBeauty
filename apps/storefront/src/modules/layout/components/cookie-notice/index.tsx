"use client"

import {
  type Consent,
  getConsent,
  getNoticeState,
  setConsent,
  subscribe,
} from "@lib/util/cookie-consent"
import { useEffect, useRef, useSyncExternalStore } from "react"

/*
 * COPY: Review before shipping.
 * Nigeria's data protection directive (GAID 2025, articles 7 and 19) asks for a
 * notice in the middle or at the side of the page, not the bottom, with accept
 * and decline. The two buttons look the same on purpose: neither is pushed.
 * It doesn't block the page, and nothing optional loads until someone accepts.
 */
export default function CookieNotice() {
  // Hidden on the server, so visitors who have answered never see it flash.
  const state = useSyncExternalStore(subscribe, getNoticeState, () => "hidden")
  const panel = useRef<HTMLElement>(null)
  const openedFrom = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (state === "reopened") {
      openedFrom.current = document.activeElement as HTMLElement | null
      panel.current?.focus()
    }
  }, [state])

  if (state === "hidden") {
    return null
  }

  const answer = (consent: Consent) => {
    setConsent(consent)
    openedFrom.current?.focus()
    openedFrom.current = null
  }
  const current = state === "reopened" ? getConsent() : null

  return (
    <section
      ref={panel}
      tabIndex={-1}
      aria-labelledby="cookie-notice-title"
      data-testid="cookie-notice"
      className="zb-cookie-notice"
    >
      <h2 id="cookie-notice-title" className="zb-h3">
        Cookies on this shop
      </h2>
      <p className="mt-3">
        Necessary cookies remember your bag and keep you signed in, so they are
        always on.
      </p>
      <p className="mt-2">
        Optional cookies would count visits to help us improve the shop. We
        don&apos;t use any yet, and never will for you unless you accept.
      </p>
      {current && (
        <p className="mt-2 font-semibold">
          You have {current} optional cookies.
        </p>
      )}
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          className="zb-btn-ghost zb-btn-sm"
          onClick={() => answer("declined")}
        >
          Decline
        </button>
        <button
          type="button"
          className="zb-btn-ghost zb-btn-sm"
          onClick={() => answer("accepted")}
        >
          Accept
        </button>
      </div>
      {/* A plain link: this sits outside the country routes, which "/privacy" redirects to. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/privacy#cookies" className="zb-text-btn mt-4">
        Read about our cookies
      </a>
    </section>
  )
}
