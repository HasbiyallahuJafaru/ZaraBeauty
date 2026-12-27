const deliveryLabels: Record<string, string> = {
  not_fulfilled: "Processing",
  partially_fulfilled: "Partly packed",
  fulfilled: "Packed",
  partially_shipped: "Partly sent",
  shipped: "On its way",
  partially_delivered: "Partly delivered",
  delivered: "Delivered",
  canceled: "Cancelled",
}

const paymentLabels: Record<string, string> = {
  not_paid: "Not paid",
  awaiting: "Awaiting payment",
  authorized: "Authorised",
  partially_authorized: "Partly authorised",
  captured: "Paid",
  partially_captured: "Partly paid",
  refunded: "Refunded",
  partially_refunded: "Partly refunded",
  canceled: "Cancelled",
  requires_action: "Needs attention",
}

const readable = (status: string) => {
  const words = status.split("_").join(" ")
  return words.slice(0, 1).toUpperCase() + words.slice(1)
}

export const orderStatusLabel = (order: {
  status?: string | null
  fulfillment_status?: string | null
}) => {
  if (order.status === "canceled") {
    return "Cancelled"
  }
  const status = order.fulfillment_status ?? "not_fulfilled"
  return deliveryLabels[status] ?? readable(status)
}

export const paymentStatusLabel = (status?: string | null) =>
  status ? paymentLabels[status] ?? readable(status) : null
