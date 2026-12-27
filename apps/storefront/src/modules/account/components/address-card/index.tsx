"use client"

import { deleteCustomerAddress } from "@lib/data/customer"
import useToggleState from "@lib/hooks/use-toggle-state"
import { HttpTypes } from "@medusajs/types"
import AddressLines from "@modules/common/components/address-lines"
import { useState } from "react"
import AddressModal from "./address-modal"

const actionClass =
  "zb-text-btn"

const AddressCard = ({
  region,
  address,
}: {
  region: HttpTypes.StoreRegion
  address: HttpTypes.StoreCustomerAddress
}) => {
  const [removing, setRemoving] = useState(false)
  const { state, open, close } = useToggleState(false)
  const name = [address.first_name, address.last_name].filter(Boolean).join(" ")

  const removeAddress = async () => {
    setRemoving(true)
    await deleteCustomerAddress(address.id)
    setRemoving(false)
  }

  return (
    <div
      className="flex min-h-[176px] flex-col justify-between gap-4 rounded-md border border-ink/10 p-5"
      data-testid="address-container"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <h2
            className="min-w-0 break-words text-[15px] font-bold text-ink"
            data-testid="address-name"
          >
            {name}
          </h2>
          {address.is_default_billing && (
            <span className="shrink-0 rounded-sm bg-brand-100 px-2 py-0.5 text-[12px] font-semibold text-ink">
              Billing
            </span>
          )}
        </div>
        <div
          className="mt-1 text-[14px] leading-relaxed text-ink-500"
          data-testid="address-address"
        >
          <AddressLines address={address} showName={false} />
          {address.phone && <span className="block">{address.phone}</span>}
        </div>
      </div>
      <div className="flex items-center gap-5">
        <button
          type="button"
          className={actionClass}
          onClick={open}
          data-testid="address-edit-button"
        >
          Edit<span className="sr-only"> address for {name}</span>
        </button>
        <button
          type="button"
          className={actionClass}
          onClick={removeAddress}
          disabled={removing}
          data-testid="address-delete-button"
        >
          {removing ? "Removing…" : "Remove"}
          <span className="sr-only"> address for {name}</span>
        </button>
      </div>
      <AddressModal
        region={region}
        address={address}
        isOpen={state}
        close={close}
      />
    </div>
  )
}

export default AddressCard
