import crypto from "node:crypto"
import {
  AbstractPaymentProvider,
  BigNumber,
  MedusaError,
  PaymentActions,
  PaymentSessionStatus,
} from "@medusajs/framework/utils"
import type {
  AuthorizePaymentInput,
  AuthorizePaymentOutput,
  BigNumberInput,
  CancelPaymentInput,
  CancelPaymentOutput,
  CapturePaymentInput,
  CapturePaymentOutput,
  DeletePaymentInput,
  DeletePaymentOutput,
  GetPaymentStatusInput,
  GetPaymentStatusOutput,
  InitiatePaymentInput,
  InitiatePaymentOutput,
  Logger,
  ProviderWebhookPayload,
  RefundPaymentInput,
  RefundPaymentOutput,
  RetrievePaymentInput,
  RetrievePaymentOutput,
  UpdatePaymentInput,
  UpdatePaymentOutput,
  WebhookActionResult,
} from "@medusajs/framework/types"
import {
  assertAllowedReturnUrl,
  buildReference,
  readCustomerEmail,
  toMajorUnits,
} from "../../lib/payment-helpers"

type PaystackOptions = {
  secretKey: string
  storefrontUrl: string
}

type InjectedDependencies = {
  logger: Logger
}

type PaystackResponse<T> = {
  status: boolean
  message: string
  data: T
}

type PaystackInitData = {
  authorization_url: string
  access_code: string
  reference: string
}

type PaystackTransaction = {
  id: number
  status:
    | "success"
    | "failed"
    | "abandoned"
    | "ongoing"
    | "pending"
    | "processing"
    | "queued"
    | "reversed"
  reference: string
  amount: number
  currency: string
  metadata?: { session_id?: string } | string | null
}

const PAYSTACK_API = "https://api.paystack.co"

// Paystack takes amounts in the currency's subunit (kobo for NGN).
const toSubunit = (amount: BigNumberInput) =>
  Math.round(toMajorUnits(amount) * 100)

class PaystackProviderService extends AbstractPaymentProvider<PaystackOptions> {
  static identifier = "paystack"

  protected logger_: Logger
  protected options_: PaystackOptions

  static validateOptions(options: Record<string, unknown>) {
    if (!options.secretKey) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Paystack: the secretKey option is required (PAYSTACK_SECRET_KEY)"
      )
    }
    if (!options.storefrontUrl) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Paystack: the storefrontUrl option is required (STOREFRONT_URL)"
      )
    }
  }

  constructor(container: InjectedDependencies, options: PaystackOptions) {
    super(container, options)
    this.logger_ = container.logger
    this.options_ = options
  }

  private async request<T>(path: string, init: RequestInit = {}) {
    const res = await fetch(`${PAYSTACK_API}${path}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${this.options_.secretKey}`,
        "Content-Type": "application/json",
        ...init.headers,
      },
    })
    const body = (await res.json().catch(() => null)) as PaystackResponse<T> | null

    if (!res.ok || !body?.status) {
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `Paystack ${path} failed: ${body?.message ?? res.statusText}`
      )
    }
    return body.data
  }

  private async createTransaction(input: InitiatePaymentInput | UpdatePaymentInput) {
    const data = (input.data ?? {}) as Record<string, unknown>
    const sessionId = data.session_id as string | undefined
    const email = readCustomerEmail(input)
    const callbackUrl = data.callback_url as string | undefined

    if (!email) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "Paystack needs the customer's email address before payment"
      )
    }
    if (callbackUrl) {
      assertAllowedReturnUrl(callbackUrl, this.options_.storefrontUrl)
    }

    const reference = buildReference(sessionId)
    const init = await this.request<PaystackInitData>("/transaction/initialize", {
      method: "POST",
      body: JSON.stringify({
        email,
        amount: String(toSubunit(input.amount)),
        currency: input.currency_code.toUpperCase(),
        reference,
        callback_url: callbackUrl,
        metadata: { session_id: sessionId },
      }),
    })

    return {
      ...data,
      email,
      reference: init.reference,
      access_code: init.access_code,
      redirect_url: init.authorization_url,
      amount_subunit: toSubunit(input.amount),
    }
  }

  private async verify(reference: string) {
    return this.request<PaystackTransaction>(
      `/transaction/verify/${encodeURIComponent(reference)}`
    )
  }

  private mapStatus(status: PaystackTransaction["status"]) {
    switch (status) {
      case "success":
        return PaymentSessionStatus.CAPTURED
      case "failed":
      case "reversed":
        return PaymentSessionStatus.ERROR
      case "abandoned":
        return PaymentSessionStatus.CANCELED
      default:
        return PaymentSessionStatus.PENDING
    }
  }

  async initiatePayment(input: InitiatePaymentInput): Promise<InitiatePaymentOutput> {
    const data = await this.createTransaction(input)
    return { id: data.reference, data }
  }

  async updatePayment(input: UpdatePaymentInput): Promise<UpdatePaymentOutput> {
    // A Paystack reference is single-use and its amount is fixed, so any change
    // to the cart total starts a new transaction.
    const data = await this.createTransaction(input)
    return { data }
  }

  async authorizePayment(input: AuthorizePaymentInput): Promise<AuthorizePaymentOutput> {
    const reference = input.data?.reference as string | undefined
    if (!reference) {
      return { status: PaymentSessionStatus.ERROR, data: input.data }
    }

    const tx = await this.verify(reference)
    const expected = input.data?.amount_subunit as number | undefined
    const status = this.mapStatus(tx.status)

    // Never trust a success that doesn't match what we asked for.
    if (
      status === PaymentSessionStatus.CAPTURED &&
      expected !== undefined &&
      tx.amount < expected
    ) {
      this.logger_.warn(
        `Paystack ${reference}: paid ${tx.amount} but expected ${expected}`
      )
      return { status: PaymentSessionStatus.ERROR, data: { ...input.data, paystack_status: tx.status } }
    }

    return {
      status,
      data: { ...input.data, paystack_id: tx.id, paystack_status: tx.status },
    }
  }

  async capturePayment(input: CapturePaymentInput): Promise<CapturePaymentOutput> {
    // Paystack charges settle immediately; there is no separate capture.
    return { data: input.data }
  }

  async refundPayment(input: RefundPaymentInput): Promise<RefundPaymentOutput> {
    const reference = input.data?.reference as string
    const refund = await this.request<Record<string, unknown>>("/refund", {
      method: "POST",
      body: JSON.stringify({
        transaction: reference,
        amount: toSubunit(input.amount),
      }),
    })
    return { data: { ...input.data, last_refund: refund } }
  }

  async cancelPayment(input: CancelPaymentInput): Promise<CancelPaymentOutput> {
    // Unpaid Paystack transactions simply expire.
    return { data: input.data }
  }

  async deletePayment(input: DeletePaymentInput): Promise<DeletePaymentOutput> {
    return { data: input.data }
  }

  async getPaymentStatus(input: GetPaymentStatusInput): Promise<GetPaymentStatusOutput> {
    const reference = input.data?.reference as string | undefined
    if (!reference) {
      return { status: PaymentSessionStatus.PENDING, data: input.data }
    }
    const tx = await this.verify(reference)
    return { status: this.mapStatus(tx.status), data: input.data }
  }

  async retrievePayment(input: RetrievePaymentInput): Promise<RetrievePaymentOutput> {
    const reference = input.data?.reference as string
    const tx = await this.verify(reference)
    return { data: { ...input.data, transaction: tx } }
  }

  async getWebhookActionAndData(
    payload: ProviderWebhookPayload["payload"]
  ): Promise<WebhookActionResult> {
    const signature = payload.headers["x-paystack-signature"]
    const raw =
      typeof payload.rawData === "string"
        ? payload.rawData
        : Buffer.from(payload.rawData as Buffer).toString("utf8")

    const expected = crypto
      .createHmac("sha512", this.options_.secretKey)
      .update(raw)
      .digest("hex")

    if (
      typeof signature !== "string" ||
      signature.length !== expected.length ||
      !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))
    ) {
      this.logger_.warn("Paystack webhook rejected: bad signature")
      return { action: PaymentActions.NOT_SUPPORTED }
    }

    const event = payload.data as { event?: string; data?: PaystackTransaction }
    if (event.event !== "charge.success" || !event.data) {
      return { action: PaymentActions.NOT_SUPPORTED }
    }

    // Confirm with Paystack directly rather than trusting the payload alone.
    const tx = await this.verify(event.data.reference)
    const metadata =
      typeof tx.metadata === "string" ? JSON.parse(tx.metadata) : tx.metadata
    const sessionId = metadata?.session_id as string | undefined

    if (tx.status !== "success" || !sessionId) {
      return { action: PaymentActions.NOT_SUPPORTED }
    }

    return {
      action: PaymentActions.SUCCESSFUL,
      data: {
        session_id: sessionId,
        amount: new BigNumber(tx.amount / 100),
      },
    }
  }
}

export default PaystackProviderService
