import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

/* Read-only: the store API has no way for a customer to change their email. */
const ProfileEmail = ({ customer }: { customer: HttpTypes.StoreCustomer }) => (
  <div className="py-5" data-testid="account-email-editor">
    <h2 className="text-[13px] font-semibold text-ink-500">Email</h2>
    <p
      className="mt-0.5 break-words text-[15px] font-semibold leading-relaxed text-ink"
      data-testid="current-info"
    >
      {customer.email}
    </p>
    <p className="mt-0.5 text-[13px] text-ink-500">
      You sign in with this address. To change it,{" "}
      <LocalizedClientLink
        href="/contact"
        className="font-semibold text-ink underline underline-offset-4 hover:text-brand-600"
      >
        contact us
      </LocalizedClientLink>
      .
    </p>
  </div>
)

export default ProfileEmail
