import {
  AbstractPaymentProvider,
  MedusaError,
  PaymentActions,
  PaymentSessionStatus,
} from "@medusajs/framework/utils"
import type {
  AuthorizePaymentInput,
  AuthorizePaymentOutput,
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

type GlobalPayOptions = {
  apiKey: string
  storefrontUrl: string
  baseUrl?: string
}

type InjectedDependencies = {
  logger: Logger
}

type GlobalPayEnvelope<T> = {
  isSuccessful: boolean
  error: unknown
  data: T
  successMessage?: string
  responseCode?: string
}

type PaymentLinkData = {
  checkoutUrl: string
  accessCode: string
  redirectURL: string
  transactionReference: string
  merchantMode: string
  merchantCurrencies: string[]
}

type VerifiedTransaction = {
  status: "successful" | "failed" | "pending"
  amount: number
  currency: string
}

const DEFAULT_BASE_URL =
  "https://paygw.globalpay.com.ng/globalpay-paymentgateway/api"

class GlobalPayProviderService extends AbstractPaymentProvider<GlobalPayOptions> {
  static identifier = "globalpay"

  protected logger_: Logger
  protected options_: GlobalPayOptions

  static validateOptions(options: Record<string, unknown>) {
    if (!options.apiKey) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "GlobalPay: the apiKey option is required (GLOBALPAY_API_KEY)"
      )
    }
    if (!options.storefrontUrl) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "GlobalPay: the storefrontUrl option is required (STOREFRONT_URL)"
      )
    }
  }

  constructor(container: InjectedDependencies, options: GlobalPayOptions) {
    super(container, options)
    this.logger_ = container.logger
    this.options_ = options
  }

  private get baseUrl() {
    return (this.options_.baseUrl || DEFAULT_BASE_URL).replace(/\/$/, "")
  }

  private async request<T>(path: string, init: RequestInit = {}) {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        // GlobalPay requires the header name in lowercase.
        apikey: this.options_.apiKey,
        language: "en",
        "Content-Type": "application/json",
        ...init.headers,
      },
    })
    const body = (await res.json().catch(() => null)) as GlobalPayEnvelope<T> | null

    if (!res.ok || !body?.isSuccessful) {
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `GlobalPay ${path} failed: ${JSON.stringify(body?.error ?? res.statusText)}`
      )
    }
    return body.data
  }

  private async createPaymentLink(input: InitiatePaymentInput | UpdatePaymentInput) {
    const data = (input.data ?? {}) as Record<string, unknown>
    const sessionId = data.session_id as string | undefined
    const email = readCustomerEmail(input)
    const redirectUrl = data.callback_url as string | undefined
    const customer = (data.customer ?? {}) as Record<string, string | undefined>

    if (!email) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "GlobalPay needs the customer's email address before payment"
      )
    }
    if (redirectUrl) {
      assertAllowedReturnUrl(redirectUrl, this.options_.storefrontUrl)
    }

    const reference = buildReference(sessionId)
    // GlobalPay takes the amount in naira with up to two decimals (kobo).
    const amount = Math.round(toMajorUnits(input.amount) * 100) / 100

    const link = await this.request<PaymentLinkData>(
      "/paymentgateway/generate-payment-link",
      {
        method: "POST",
        body: JSON.stringify({
          amount,
          merchantTransactionReference: reference,
          redirectUrl,
          customer: {
            firstName: customer.first_name || "Customer",
            lastName: customer.last_name || "Customer",
            currency: input.currency_code.toUpperCase(),
            phoneNumber: customer.phone || "",
            address: customer.address || "Not provided",
            emailAddress: email,
            paymentFormCustomFields: [
              { name: "session_id", value: sessionId ?? "" },
            ],
          },
        }),
      }
    )

    return {
      ...data,
      email,
      reference,
      amount,
      globalpay_reference: link.transactionReference,
      access_code: link.accessCode,
      redirect_url: link.checkoutUrl,
    }
  }

  /**
   * Confirms a transaction with GlobalPay.
   *
   * NOT YET IMPLEMENTED: this needs the "Reconciliation > Requery" endpoint
   * from docs.globalpay.ng (path, response fields and status values). Until then
   * it throws, so no GlobalPay payment can be marked as paid without a
   * server-side check against GlobalPay.
   */
  private async verify(reference: string): Promise<VerifiedTransaction> {
    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      `GlobalPay transaction verification is not configured yet (reference ${reference})`
    )
  }

  private mapStatus(status: VerifiedTransaction["status"]) {
    switch (status) {
      case "successful":
        return PaymentSessionStatus.CAPTURED
      case "failed":
        return PaymentSessionStatus.ERROR
      default:
        return PaymentSessionStatus.PENDING
    }
  }

  async initiatePayment(input: InitiatePaymentInput): Promise<InitiatePaymentOutput> {
    const data = await this.createPaymentLink(input)
    return { id: data.reference, data }
  }

  async updatePayment(input: UpdatePaymentInput): Promise<UpdatePaymentOutput> {
    const data = await this.createPaymentLink(input)
    return { data }
  }

  async authorizePayment(input: AuthorizePaymentInput): Promise<AuthorizePaymentOutput> {
    const reference = input.data?.reference as string | undefined
    if (!reference) {
      return { status: PaymentSessionStatus.ERROR, data: input.data }
    }

    const tx = await this.verify(reference)
    const expected = input.data?.amount as number | undefined
    const status = this.mapStatus(tx.status)

    if (
      status === PaymentSessionStatus.CAPTURED &&
      expected !== undefined &&
      tx.amount < expected
    ) {
      this.logger_.warn(
        `GlobalPay ${reference}: paid ${tx.amount} but expected ${expected}`
      )
      return { status: PaymentSessionStatus.ERROR, data: input.data }
    }

    return { status, data: { ...input.data, globalpay_status: tx.status } }
  }

  async capturePayment(input: CapturePaymentInput): Promise<CapturePaymentOutput> {
    return { data: input.data }
  }

  async refundPayment(_input: RefundPaymentInput): Promise<RefundPaymentOutput> {
    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      "GlobalPay refunds are made from the GlobalPay merchant dashboard"
    )
  }

  async cancelPayment(input: CancelPaymentInput): Promise<CancelPaymentOutput> {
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
    return { data: input.data }
  }

  async getWebhookActionAndData(
    _payload: ProviderWebhookPayload["payload"]
  ): Promise<WebhookActionResult> {
    // Pending the webhook docs: the redirect back to the storefront completes
    // the order. Unknown payloads are ignored rather than trusted.
    return { action: PaymentActions.NOT_SUPPORTED }
  }
}

export default GlobalPayProviderService
