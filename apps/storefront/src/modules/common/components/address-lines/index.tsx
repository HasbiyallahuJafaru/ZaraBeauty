type Address = {
  first_name?: string | null
  last_name?: string | null
  company?: string | null
  address_1?: string | null
  address_2?: string | null
  city?: string | null
  province?: string | null
  postal_code?: string | null
  country_code?: string | null
}

const countryNames = new Intl.DisplayNames(["en"], { type: "region" })
const join = (...parts: (string | null | undefined)[]) =>
  parts.filter(Boolean).join(", ")

/* Postal address, one part per line. Parts the customer left out are skipped. */
const AddressLines = ({
  address,
  showName = true,
}: {
  address: Address
  showName?: boolean
}) => {
  const lines = [
    showName && [address.first_name, address.last_name].filter(Boolean).join(" "),
    address.company,
    join(address.address_1, address.address_2),
    join(address.city, address.province, address.postal_code),
    address.country_code && countryNames.of(address.country_code.toUpperCase()),
  ].filter(Boolean)

  return (
    <>
      {lines.map((line, i) => (
        <span key={i} className="block break-words">
          {line}
        </span>
      ))}
    </>
  )
}

export default AddressLines
