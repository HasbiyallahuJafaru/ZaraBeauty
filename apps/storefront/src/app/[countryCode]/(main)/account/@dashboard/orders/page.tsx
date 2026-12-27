import { Metadata } from "next"

import OrderOverview from "@modules/account/components/order-overview"
import { notFound } from "next/navigation"
import { listOrders } from "@lib/data/orders"
import AccountPageHeader from "@modules/account/components/page-header"
import TransferRequestForm from "@modules/account/components/transfer-request-form"

export const metadata: Metadata = {
  title: "Orders",
  description: "Overview of your previous orders.",
}

export default async function Orders() {
  const orders = await listOrders(50)

  if (!orders) {
    notFound()
  }

  return (
    <div className="w-full" data-testid="orders-page-wrapper">
      <AccountPageHeader title="Orders">
        See what you&apos;ve ordered and where each order is up to.
      </AccountPageHeader>
      <OrderOverview orders={orders} />
      <TransferRequestForm />
    </div>
  )
}
