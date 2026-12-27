"use client"

import { createTransferRequest } from "@lib/data/orders"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import { useActionState } from "react"

export default function TransferRequestForm() {
  const [state, formAction] = useActionState(createTransferRequest, {
    success: false,
    error: null,
    order: null,
  })

  return (
    <section className="mt-8 border-t border-ink/10 pt-6">
      <h2 className="zb-h3">Missing an order?</h2>
      <p className="mt-1 max-w-[60ch] text-[15px] leading-relaxed text-ink-500">
        If you checked out without signing in, enter the order ID to ask for it
        to be added to this account.
      </p>
      <form
        action={formAction}
        className="mt-4 flex max-w-lg flex-col gap-2 xsmall:flex-row"
      >
        <Input label="Order ID" name="order_id" required />
        <SubmitButton variant="secondary" className="shrink-0">
          Request order
        </SubmitButton>
      </form>
      <ErrorMessage
        error={
          state.error &&
          "We couldn't request that order. Check the order ID and try again."
        }
      />
      <div role="status">
        {state.success && state.order && (
          <p className="mt-3 rounded-md bg-brand-100 px-4 py-3 text-[14px] text-ink">
            Request made for order {state.order.id}. It will show here once the
            request is approved.
          </p>
        )}
      </div>
    </section>
  )
}
