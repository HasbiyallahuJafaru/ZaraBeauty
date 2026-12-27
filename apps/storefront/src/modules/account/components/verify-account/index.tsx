"use client"

import { useEffect, useRef, useState } from "react"
import { useSearchParams } from "next/navigation"
import { confirmEmailVerification } from "@lib/data/customer"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type VerificationState = "verifying" | "success" | "error"

const titles: Record<VerificationState, string> = {
  verifying: "Checking your email",
  success: "Email verified",
  error: "This link didn't work",
}

const messages: Record<VerificationState, string> = {
  verifying: "This only takes a moment.",
  success: "You can now sign in to your account.",
  error:
    "The link is invalid or has expired. Sign in to be sent a new one.",
}

const VerifyAccount = () => {
  const searchParams = useSearchParams()
  const token = searchParams.get("token")
  const [state, setState] = useState<VerificationState>("verifying")
  // Guard against the effect running twice in React Strict Mode, which would
  // consume the single-use token before the customer sees the result.
  const confirmed = useRef(false)

  useEffect(() => {
    if (confirmed.current) {
      return
    }
    confirmed.current = true

    if (!token) {
      setState("error")
      return
    }

    confirmEmailVerification(token).then(({ success }) =>
      setState(success ? "success" : "error")
    )
  }, [token])

  return (
    <div
      className="flex w-full max-w-md flex-col items-center gap-4 rounded-lg border border-ink/10 bg-white p-6 text-center small:p-8"
      data-testid="verify-account-page"
    >
      <h1 className="zb-display text-[32px] leading-tight">
        {titles[state]}
      </h1>
      <p className="text-[15px] leading-relaxed text-ink-500" role="status">
        {messages[state]}
      </p>
      {state !== "verifying" && (
        <LocalizedClientLink href="/account" className="zb-btn-primary mt-1">
          Go to sign in
        </LocalizedClientLink>
      )}
    </div>
  )
}

export default VerifyAccount
