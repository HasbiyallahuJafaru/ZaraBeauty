"use client"

import useToggleState from "@lib/hooks/use-toggle-state"
import { HttpTypes } from "@medusajs/types"
import { PlusIcon } from "@modules/common/components/icons"
import AddressModal from "./address-modal"

const AddAddress = ({ region }: { region: HttpTypes.StoreRegion }) => {
  const { state, open, close } = useToggleState(false)

  return (
    <>
      <button
        type="button"
        className="flex min-h-[176px] w-full flex-col items-center justify-center gap-2 rounded-md border border-dashed border-ink/30 p-5 text-[15px] font-semibold text-ink transition-colors hover:border-ink hover:bg-brand-100"
        onClick={open}
        data-testid="add-address-button"
      >
        <PlusIcon size={22} />
        Add an address
      </button>
      <AddressModal region={region} isOpen={state} close={close} />
    </>
  )
}

export default AddAddress
