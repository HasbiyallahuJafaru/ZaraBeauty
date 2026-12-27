"use client"

import { addCustomerAddress, updateCustomerAddress } from "@lib/data/customer"
import { HttpTypes } from "@medusajs/types"
import AddressLines from "@modules/common/components/address-lines"
import React, { useActionState, useEffect } from "react"
import AccountInfo from "../account-info"
import AddressFields from "../address-fields"

type MyInformationProps = {
  customer: HttpTypes.StoreCustomer
  regions: HttpTypes.StoreRegion[]
}

type FormState = { success: boolean; error: string | null }

const ProfileBillingAddress: React.FC<MyInformationProps> = ({
  customer,
  regions,
}) => {
  const [successState, setSuccessState] = React.useState(false)
  const countries = regions.flatMap((region) => region.countries ?? [])

  const billingAddress = customer.addresses?.find(
    (addr) => addr.is_default_billing
  )

  const [state, formAction] = useActionState(
    (_state: FormState, formData: FormData) =>
      billingAddress
        ? updateCustomerAddress({ addressId: billingAddress.id }, formData)
        : addCustomerAddress({ isDefaultBilling: true }, formData),
    { success: false, error: null }
  )

  useEffect(() => {
    setSuccessState(state.success)
  }, [state])

  return (
    <form action={formAction} className="w-full">
      <AccountInfo
        label="Billing address"
        currentInfo={
          billingAddress ? (
            <AddressLines address={billingAddress} />
          ) : (
            "Not added yet"
          )
        }
        isSuccess={successState}
        isError={!!state.error}
        clearState={() => setSuccessState(false)}
        data-testid="account-billing-address-editor"
      >
        <AddressFields
          address={billingAddress}
          countries={countries}
          defaultPhone={customer.phone}
          phoneRequired
          testIdPrefix="billing-"
        />
      </AccountInfo>
    </form>
  )
}

export default ProfileBillingAddress
