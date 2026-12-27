export const PAYMENT_ERRORS: Record<string, string> = {
  payment_failed:
    "We couldn't confirm your payment, so no order was placed. If you cancelled, you can try again or choose another payment method.",
  order_failed:
    "Something went wrong while confirming your order. If you were charged, please contact us with your payment reference and we'll sort it out.",
}

export const getPaymentErrorMessage = (code?: string | null) =>
  code ? PAYMENT_ERRORS[code] ?? null : null
