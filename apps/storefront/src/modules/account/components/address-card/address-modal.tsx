"use client"

import { addCustomerAddress, updateCustomerAddress } from "@lib/data/customer"
import { HttpTypes } from "@medusajs/types"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Modal from "@modules/common/components/modal"
import { Button } from "@modules/common/components/ui"
import { useActionState, useEffect } from "react"
import AddressFields from "../address-fields"

type AddressModalProps = {
  region: HttpTypes.StoreRegion
  /* Leave out to add a new address. */
  address?: HttpTypes.StoreCustomerAddress
  isOpen: boolean
  close: () => void
}

type FormState = { success: boolean; error: string | null }

const AddressForm = ({
  region,
  address,
  close,
}: Omit<AddressModalProps, "isOpen">) => {
  const [state, formAction] = useActionState(
    (_state: FormState, formData: FormData) =>
      address
        ? updateCustomerAddress({ addressId: address.id }, formData)
        : addCustomerAddress({}, formData),
    { success: false, error: null }
  )

  useEffect(() => {
    if (state.success) {
      close()
    }
  }, [state, close])

  return (
    <form action={formAction}>
      <AddressFields address={address} countries={region.countries ?? []} />
      <ErrorMessage
        error={
          state.error && "We couldn't save this address. Please try again."
        }
        data-testid="address-error"
      />
      <div className="mt-6 flex justify-end gap-2">
        <Button
          type="button"
          variant="secondary"
          onClick={close}
          data-testid="cancel-button"
        >
          Cancel
        </Button>
        <SubmitButton data-testid="save-button">Save address</SubmitButton>
      </div>
    </form>
  )
}

const AddressModal = ({ isOpen, close, address, region }: AddressModalProps) => (
  <Modal
    isOpen={isOpen}
    close={close}
    data-testid={address ? "edit-address-modal" : "add-address-modal"}
  >
    <Modal.Title>{address ? "Edit address" : "Add an address"}</Modal.Title>
    <AddressForm region={region} address={address} close={close} />
  </Modal>
)

export default AddressModal
