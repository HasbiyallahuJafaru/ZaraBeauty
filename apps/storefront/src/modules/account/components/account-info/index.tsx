import useToggleState from "@lib/hooks/use-toggle-state"
import ErrorMessage from "@modules/checkout/components/error-message"
import { CheckIcon } from "@modules/common/components/icons"
import { Button } from "@modules/common/components/ui"
import { useEffect } from "react"
import { useFormStatus } from "react-dom"

type AccountInfoProps = {
  label: string
  currentInfo: React.ReactNode
  isSuccess?: boolean
  isError?: boolean
  errorMessage?: string
  clearState: () => void
  children?: React.ReactNode
  "data-testid"?: string
}

/* One editable row on the profile page. Must sit inside a <form>. */
const AccountInfo = ({
  label,
  currentInfo,
  isSuccess,
  isError,
  clearState,
  errorMessage = "We couldn't save that. Please try again.",
  children,
  "data-testid": dataTestid,
}: AccountInfoProps) => {
  const { state: isOpen, close, open } = useToggleState()
  const { pending } = useFormStatus()

  useEffect(() => {
    if (isSuccess) {
      close()
    }
  }, [isSuccess, close])

  return (
    <div className="py-5" data-testid={dataTestid}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-[13px] font-semibold text-ink-500">{label}</h2>
          <div
            className="mt-0.5 break-words text-[15px] font-semibold leading-relaxed text-ink"
            data-testid="current-info"
          >
            {currentInfo}
          </div>
        </div>
        {!isOpen && (
          <button
            type="button"
            onClick={() => {
              clearState()
              open()
            }}
            className="zb-text-btn shrink-0"
            data-testid="edit-button"
          >
            Edit<span className="sr-only"> {label.toLowerCase()}</span>
          </button>
        )}
      </div>

      <div role="status">
        {isSuccess && (
          <p
            className="mt-3 inline-flex items-center gap-2 rounded-md bg-brand-100 px-3 py-2 text-[14px] font-medium text-ink"
            data-testid="success-message"
          >
            <CheckIcon size={16} /> {label} updated
          </p>
        )}
      </div>

      {isOpen && (
        <div className="mt-4">
          {children}
          {isError && (
            <ErrorMessage error={errorMessage} data-testid="error-message" />
          )}
          <div className="mt-4 flex gap-2">
            <Button isLoading={pending} type="submit" data-testid="save-button">
              Save
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={close}
              disabled={pending}
              data-testid="cancel-button"
            >
              Cancel
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

export default AccountInfo
