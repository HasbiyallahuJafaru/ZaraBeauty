import Input from "@modules/common/components/input"
import NativeSelect from "@modules/common/components/native-select"
import { HttpTypes } from "@medusajs/types"

type AddressFieldsProps = {
  address?: HttpTypes.StoreCustomerAddress
  countries: HttpTypes.StoreRegionCountry[]
  defaultPhone?: string | null
  phoneRequired?: boolean
  testIdPrefix?: string
}

/* Inputs shared by the add, edit and billing address forms. */
const AddressFields = ({
  address,
  countries,
  defaultPhone,
  phoneRequired,
  testIdPrefix = "",
}: AddressFieldsProps) => {
  const onlyCountry = countries.length === 1 ? countries[0].iso_2 : undefined

  return (
    <div className="grid w-full grid-cols-1 gap-3 xsmall:grid-cols-2">
      <Input
        label="First name"
        name="first_name"
        required
        autoComplete="given-name"
        defaultValue={address?.first_name ?? undefined}
        data-testid={`${testIdPrefix}first-name-input`}
      />
      <Input
        label="Last name"
        name="last_name"
        required
        autoComplete="family-name"
        defaultValue={address?.last_name ?? undefined}
        data-testid={`${testIdPrefix}last-name-input`}
      />
      <div className="xsmall:col-span-2">
        <Input
          label="Address"
          name="address_1"
          required
          autoComplete="address-line1"
          defaultValue={address?.address_1 ?? undefined}
          data-testid={`${testIdPrefix}address-1-input`}
        />
      </div>
      <div className="xsmall:col-span-2">
        <Input
          label="Apartment, suite, etc. (optional)"
          name="address_2"
          autoComplete="address-line2"
          defaultValue={address?.address_2 ?? undefined}
          data-testid={`${testIdPrefix}address-2-input`}
        />
      </div>
      <Input
        label="City"
        name="city"
        required
        autoComplete="address-level2"
        defaultValue={address?.city ?? undefined}
        data-testid={`${testIdPrefix}city-input`}
      />
      <Input
        label="State"
        name="province"
        autoComplete="address-level1"
        defaultValue={address?.province ?? undefined}
        data-testid={`${testIdPrefix}state-input`}
      />
      <Input
        label="Postal code (optional)"
        name="postal_code"
        autoComplete="postal-code"
        defaultValue={address?.postal_code ?? undefined}
        data-testid={`${testIdPrefix}postal-code-input`}
      />
      <NativeSelect
        name="country_code"
        required
        autoComplete="country"
        aria-label="Country"
        placeholder="Country"
        defaultValue={address?.country_code ?? onlyCountry ?? ""}
        data-testid={`${testIdPrefix}country-select`}
      >
        {countries.map((country) => (
          <option key={country.iso_2} value={country.iso_2}>
            {country.display_name}
          </option>
        ))}
      </NativeSelect>
      <Input
        label={phoneRequired ? "Phone" : "Phone (optional)"}
        name="phone"
        type="tel"
        required={phoneRequired}
        autoComplete="tel"
        defaultValue={address?.phone ?? defaultPhone ?? undefined}
        data-testid={`${testIdPrefix}phone-input`}
      />
      <Input
        label="Company (optional)"
        name="company"
        autoComplete="organization"
        defaultValue={address?.company ?? undefined}
        data-testid={`${testIdPrefix}company-input`}
      />
    </div>
  )
}

export default AddressFields
