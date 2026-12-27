import { HttpTypes } from "@medusajs/types"
import { clx } from "@modules/common/components/ui"
import React from "react"

type OptionSelectProps = {
  option: HttpTypes.StoreProductOption
  /* Only values used by these variants are shown. Options can be shared
     across products, so `option.values` may list other products' sizes. */
  variants?: HttpTypes.StoreProductVariant[] | null
  current: string | undefined
  updateOption: (title: string, value: string) => void
  title: string
  name: string
  disabled: boolean
  "data-testid"?: string
}

const OptionSelect: React.FC<OptionSelectProps> = ({
  option,
  variants,
  current,
  updateOption,
  title,
  name,
  "data-testid": dataTestId,
  disabled,
}) => {
  const used = new Set(
    (variants ?? []).flatMap((variant) =>
      (variant.options ?? [])
        .filter((o) => o.option_id === option.id)
        .map((o) => o.value)
    )
  )
  const filteredOptions = (option.values ?? [])
    .map((v) => v.value)
    .filter((v) => !variants || used.has(v))

  return (
    <fieldset className="flex flex-col gap-y-3" disabled={disabled}>
      <legend className="text-[13px] font-bold mb-3 text-ink">{title}</legend>
      <div
        className="flex flex-wrap gap-2"
        data-testid={dataTestId}
      >
        {filteredOptions.map((v) => {
          const id = `${name}-${v}`.replace(/[^A-Za-z0-9_-]/g, "-")
          return (
            <div key={v} className="min-w-[104px] flex-1">
              <input
                type="radio"
                id={id}
                name={name}
                value={v}
                checked={v === current}
                onChange={() => updateOption(option.id, v)}
                className="peer sr-only"
              />
              <label
                htmlFor={id}
                className={clx(
                  "flex items-center justify-center cursor-pointer border !text-[14px] font-semibold h-11 rounded-md px-4 transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.97] peer-focus-visible:ring-4 peer-focus-visible:ring-brand-200 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
                  v === current
                    ? "border-ink bg-brand-200 text-ink"
                    : "border-ink/20 bg-white text-ink hover:border-ink"
                )}
                data-testid="option-button"
              >
                {v}
              </label>
            </div>
          )
        })}
      </div>
    </fieldset>
  )
}

export default OptionSelect
