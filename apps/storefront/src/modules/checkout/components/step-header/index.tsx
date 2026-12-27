import { CheckIcon } from "@modules/common/components/icons"
import { clx } from "@modules/common/components/ui"

/* Title row of a checkout step: number or tick, heading, and Edit once done. */
export default function StepHeader({
  number,
  title,
  isOpen,
  isDone,
  onEdit,
  "data-testid": dataTestId,
}: {
  number: number
  title: string
  isOpen: boolean
  isDone: boolean
  onEdit?: () => void
  "data-testid"?: string
}) {
  const showTick = isDone && !isOpen

  return (
    <div className="flex items-center justify-between gap-4">
      <h2
        className={clx(
          "flex items-center gap-3 font-display text-[25px] font-semibold leading-tight",
          isOpen || isDone ? "text-ink" : "text-ink-400"
        )}
      >
        <span
          aria-hidden="true"
          className={clx(
            "zb-num flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-sans text-[14px] font-bold",
            isOpen ? "bg-brand text-white" : isDone ? "bg-brand-200" : "bg-petal-200"
          )}
        >
          {showTick ? <CheckIcon size={16} /> : number}
        </span>
        {title}
        {showTick && <span className="sr-only">(completed)</span>}
      </h2>
      {showTick && onEdit && (
        <button
          type="button"
          onClick={onEdit}
          className="zb-text-btn"
          data-testid={dataTestId}
        >
          Edit<span className="sr-only"> {title.toLowerCase()}</span>
        </button>
      )}
    </div>
  )
}

export const stepCardClass =
  "rounded-lg border border-ink/10 bg-white p-5 small:p-7"

/* A selectable row (delivery option, payment provider). */
export const optionRowClass = (selected: boolean, disabled = false) =>
  clx(
    "mb-2 flex min-h-[60px] cursor-pointer items-center justify-between gap-4 rounded-md border px-4 py-3 text-[15px] text-ink transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-200",
    selected
      ? "border-ink bg-brand-100"
      : "border-ink/20 hover:border-ink",
    disabled && "cursor-not-allowed opacity-50"
  )
