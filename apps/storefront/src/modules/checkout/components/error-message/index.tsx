const ErrorMessage = ({
  error,
  "data-testid": dataTestid,
}: {
  error?: string | null
  "data-testid"?: string
}) => {
  if (!error) {
    return null
  }

  return (
    <p
      role="alert"
      className="mt-3 text-[14px] font-medium leading-snug text-[#B3261E]"
      data-testid={dataTestid}
    >
      {error}
    </p>
  )
}

export default ErrorMessage
