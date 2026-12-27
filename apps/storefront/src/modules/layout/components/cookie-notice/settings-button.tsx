"use client"

import { reopenConsent } from "@lib/util/cookie-consent"

/** Lets people change their answer as easily as they gave it. */
export default function CookieSettingsButton({
  className,
}: {
  className?: string
}) {
  return (
    <button
      type="button"
      className={className}
      onClick={reopenConsent}
      data-testid="cookie-settings"
    >
      Cookie settings
    </button>
  )
}
