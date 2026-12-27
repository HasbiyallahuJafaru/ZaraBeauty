import { UserIcon } from "@modules/common/components/icons"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const SignInPrompt = () => {
  return (
    <div className="flex items-center justify-between gap-4 rounded-lg border border-ink/10 bg-white px-5 py-4 small:px-6">
      <div className="flex items-center gap-3">
        <UserIcon size={22} className="shrink-0 text-ink" />
        <p className="text-[14px] text-ink">
          <span className="font-bold">Have an account?</span>{" "}
          <span className="text-ink-500">Sign in to check out faster.</span>
        </p>
      </div>
      <LocalizedClientLink
        href="/account"
        className="zb-btn-ghost zb-btn-sm shrink-0"
        data-testid="sign-in-button"
      >
        Sign in
      </LocalizedClientLink>
    </div>
  )
}

export default SignInPrompt
