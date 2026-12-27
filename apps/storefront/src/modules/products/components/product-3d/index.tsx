"use client"

import type { ProductModel } from "@lib/content/product-models"
import dynamic from "next/dynamic"
import { afterOpening } from "@lib/util/after-opening"
import { onSlowConnection } from "@lib/util/slow-connection"
import { useEffect, useRef, useState } from "react"

// Three.js and the model download after the page has settled.
const Viewer = dynamic(() => import("./viewer"), { ssr: false })

type Product3DProps = {
  model: ProductModel
  title: string
  size?: string
}

/*
 * Sits over the first gallery photo and plays the product's animation. People
 * who prefer less motion, or are on a slow connection, get a button instead.
 */
const Product3D = ({ model, title, size }: Product3DProps) => {
  const [active, setActive] = useState<false | "auto" | "asked">(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (
      onSlowConnection() ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return
    return afterOpening(() => setActive((now) => now || "auto"), 600)
  }, [])

  const close = () => {
    setActive(false)
    requestAnimationFrame(() =>
      buttonRef.current?.focus({ preventScroll: true })
    )
  }

  if (active) {
    return (
      <Viewer
        model={model}
        title={title}
        size={size}
        quiet={active === "auto"}
        onClose={close}
      />
    )
  }

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={() => setActive("asked")}
      className="zb-btn-light zb-btn-sm absolute bottom-4 right-4"
    >
      <svg viewBox="0 0 20 20" className="h-[18px] w-[18px]" aria-hidden="true">
        <path
          d="M10 2.5l6.5 3.75v7.5L10 17.5l-6.5-3.75v-7.5L10 2.5zM3.5 6.25L10 10l6.5-3.75M10 10v7.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
      View in 3D
    </button>
  )
}

export default Product3D
