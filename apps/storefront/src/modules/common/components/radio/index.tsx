import { clx } from "@modules/common/components/ui"

/* The drawn dot only. The surrounding headless Radio owns the role and state. */
const Radio = ({ checked }: { checked: boolean }) => (
  <span
    aria-hidden="true"
    className={clx(
      "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 bg-white",
      checked ? "border-ink" : "border-ink-400"
    )}
  >
    {checked && <span className="h-2.5 w-2.5 rounded-full bg-ink" />}
  </span>
)

export default Radio
