import { HttpTypes } from "@medusajs/types"
import AddressCard from "../address-card"
import AddAddress from "../address-card/add-address"

type AddressBookProps = {
  customer: HttpTypes.StoreCustomer
  region: HttpTypes.StoreRegion
}

const AddressBook = ({ customer, region }: AddressBookProps) => (
  <div className="grid grid-cols-1 gap-4 medium:grid-cols-2">
    {customer.addresses.map((address) => (
      <AddressCard region={region} address={address} key={address.id} />
    ))}
    <AddAddress region={region} />
  </div>
)

export default AddressBook
