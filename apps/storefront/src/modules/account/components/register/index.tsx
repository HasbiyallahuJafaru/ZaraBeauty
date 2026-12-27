"use client"

import { useActionState } from "react"
import Input from "@modules/common/components/input"
import { LOGIN_VIEW } from "@modules/account/templates/login-template"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { signup } from "@lib/data/customer"

type Props = {
  setCurrentView: (view: LOGIN_VIEW) => void
}

const Register = ({ setCurrentView }: Props) => {
  const [message, formAction] = useActionState(signup, null)

  return (
    <div
      className="flex w-full flex-col"
      data-testid="register-page"
    >
      <h1 className="zb-display text-[34px]">Create an account</h1>
      <p className="mt-1 mb-6 text-[15px] text-ink-500">
        Save your delivery details, track orders and reorder your favourites.
      </p>
      {message?.state === "verification_required" && (
        <div
          className="mb-6 w-full rounded-md border border-brand-200 bg-brand-100 p-4 text-[14px] text-ink"
          data-testid="register-verification-message"
        >
          We sent a verification link to <strong>{message.email}</strong>.
          Please check your inbox to verify your email, then sign in.
        </div>
      )}
      <form className="w-full flex flex-col" action={formAction}>
        <div className="flex w-full flex-col gap-y-3">
          <Input
            label="First name"
            name="first_name"
            required
            autoComplete="given-name"
            data-testid="first-name-input"
          />
          <Input
            label="Last name"
            name="last_name"
            required
            autoComplete="family-name"
            data-testid="last-name-input"
          />
          <Input
            label="Email"
            name="email"
            required
            type="email"
            autoComplete="email"
            data-testid="email-input"
          />
          <Input
            label="Phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            data-testid="phone-input"
          />
          <Input
            label="Password"
            name="password"
            required
            type="password"
            autoComplete="new-password"
            data-testid="password-input"
          />
        </div>
        <ErrorMessage
          error={message?.state === "error" ? message.error : null}
          data-testid="register-error"
        />
        <span className="mt-6 text-center text-[14px] text-ink-500">
          By creating an account, you agree to our{" "}
          <LocalizedClientLink
            href="/terms"
            className="underline underline-offset-4 hover:text-brand-600"
          >
            terms
          </LocalizedClientLink>
          . Our{" "}
          <LocalizedClientLink
            href="/privacy"
            className="underline underline-offset-4 hover:text-brand-600"
          >
            privacy policy
          </LocalizedClientLink>{" "}
          explains how we use your details
          .
        </span>
        <SubmitButton className="w-full mt-6" data-testid="register-button">
          Create account
        </SubmitButton>
      </form>
      <span className="mt-6 text-center text-[14px] text-ink-500">
        Already have an account?{" "}
        <button
          type="button"
          onClick={() => setCurrentView(LOGIN_VIEW.SIGN_IN)}
          className="zb-text-btn"
        >
          Sign in
        </button>
      </span>
    </div>
  )
}

export default Register
