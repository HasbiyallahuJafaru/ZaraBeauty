import { CreditCard } from "@medusajs/icons"
import React from "react"

type PaymentInfo = {
  title: string
  description: string
  icon: React.JSX.Element
}

/*
 * Payment provider IDs are `pp_{identifier}_{id}`, set in the backend's
 * medusa-config.ts. Both providers send the customer to a hosted checkout page.
 */
export const paymentInfoMap: Record<string, PaymentInfo> = {
  pp_paystack_paystack: {
    title: "Paystack",
    description: "Card, bank transfer, USSD or bank app",
    icon: <CreditCard />,
  },
  pp_globalpay_globalpay: {
    title: "GlobalPay",
    description: "Card or bank transfer, secured by Zenith Bank",
    icon: <CreditCard />,
  },
}

export const getPaymentInfo = (providerId?: string) =>
  providerId ? paymentInfoMap[providerId] : undefined

/*
 * Providers customers may pay with. GlobalPay stays out until the backend can
 * verify its payments (see STATUS.md, Blocked #2): a customer could pay and
 * never get an order.
 */
export const isHostedPayment = (providerId?: string) =>
  providerId === "pp_paystack_paystack"
