"use client"

import { addToCart } from "@lib/data/cart"
import { notifyCartUpdated } from "@lib/util/cart-events"
import { CheckIcon, PlusIcon } from "@modules/common/components/icons"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { clx } from "@modules/common/components/ui"
import Spinner from "@modules/common/icons/spinner"
import { useParams } from "next/navigation"
import { useEffect, useState } from "react"

const card = "zb-btn-soft h-11 w-full gap-1.5 px-2 text-[12px]"

/*
 * Card button. One-size products go straight into the bag; anything with a
 * choice of size links to the product page instead of guessing.
 */
export default function QuickAdd({
  handle,
  title,
  variantId,
  inStock,
  primary,
}: {
  handle: string
  title: string
  variantId?: string
  inStock: boolean
  /* The main action beside a single product, rather than one card of many. */
  primary?: boolean
}) {
  const base = primary ? "zb-btn-primary zb-btn-lg flex-1" : card
  const { countryCode } = useParams<{ countryCode: string }>()
  const [state, setState] = useState<"idle" | "adding" | "added" | "error">("idle")

  useEffect(() => {
    if (state !== "added" && state !== "error") return
    const t = setTimeout(() => setState("idle"), 2000)
    return () => clearTimeout(t)
  }, [state])

  if (!variantId) {
    return (
      <LocalizedClientLink
        href={`/products/${handle}`}
        className={base}
        aria-label={`Choose a size for ${title}`}
      >
        Choose size
      </LocalizedClientLink>
    )
  }

  if (!inStock) {
    return (
      <button type="button" disabled className={base}>
        Out of stock
      </button>
    )
  }

  const add = async () => {
    setState("adding")
    try {
      await addToCart({ variantId, quantity: 1, countryCode })
      notifyCartUpdated()
      setState("added")
    } catch {
      setState("error")
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={add}
        disabled={state === "adding"}
        aria-label={`Add ${title} to bag`}
        aria-busy={state === "adding" || undefined}
        className={clx(base, state === "added" && "bg-brand text-white")}
      >
        {state === "added" ? (
          <>
            <CheckIcon size={16} /> Added
          </>
        ) : state === "error" ? (
          "Try again"
        ) : state === "adding" ? (
          <>
            <Spinner /> Adding
          </>
        ) : (
          <>
            <PlusIcon size={16} /> Add to bag
          </>
        )}
      </button>
      <span className="sr-only" role="status">
        {state === "added" ? `${title} added to your bag` : state === "error" ? "Couldn't add to bag. Try again." : ""}
      </span>
    </>
  )
}
