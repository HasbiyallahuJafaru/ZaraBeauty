import crypto from "node:crypto"
import { BigNumber, MedusaError } from "@medusajs/framework/utils"
import type {
  BigNumberInput,
  InitiatePaymentInput,
  UpdatePaymentInput,
} from "@medusajs/framework/types"

export const toMajorUnits = (amount: BigNumberInput) =>
  new BigNumber(amount).numeric

// Gateways reject reused references, so every attempt gets a fresh suffix.
export const buildReference = (sessionId?: string) => {
  const suffix = crypto.randomBytes(4).toString("hex")
  return `zb-${sessionId ?? "pay"}-${suffix}`
}

export const readCustomerEmail = (
  input: InitiatePaymentInput | UpdatePaymentInput
) => {
  const data = (input.data ?? {}) as Record<string, unknown>
  const fromData = data.email
  if (typeof fromData === "string" && fromData.includes("@")) {
    return fromData
  }
  return input.context?.customer?.email ?? undefined
}

// The storefront tells us where to send the shopper back to. Only accept
// addresses on our own storefront so a session can't be used as an open redirect.
export const assertAllowedReturnUrl = (url: string, storefrontUrl: string) => {
  const allowed = storefrontUrl
    .split(",")
    .map((u) => u.trim())
    .filter(Boolean)
    .map((u) => new URL(u).origin)

  let origin: string
  try {
    origin = new URL(url).origin
  } catch {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Invalid return URL")
  }

  if (!allowed.includes(origin)) {
    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      `Return URL origin ${origin} is not an allowed storefront`
    )
  }
}
