"use client"

import type { ProductModel } from "@lib/content/product-models"
import { clx } from "@modules/common/components/ui"
import { useEffect, useRef, useState } from "react"
import { createProductScene, type ProductScene } from "./product-scene"

type ViewerProps = {
  model: ProductModel
  title: string
  size?: string
  /* Opened by the page, not by a click: keeps the photo until 3D is ready. */
  quiet?: boolean
  onClose: () => void
}

const Viewer = ({ model, title, size, quiet, onClose }: ViewerProps) => {
  const hostRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const sceneRef = useRef<ProductScene | undefined>(undefined)
  const sizeRef = useRef(size)
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading")
  const [open, setOpen] = useState(false)

  const quietRef = useRef(quiet)

  useEffect(() => {
    if (!quietRef.current) closeRef.current?.focus({ preventScroll: true })
    const abort = new AbortController()
    createProductScene(hostRef.current!, model, {
      size: sizeRef.current,
      reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
      signal: abort.signal,
    })
      .then((scene) => {
        if (!scene) return
        if (abort.signal.aborted) return scene.dispose()
        sceneRef.current = scene
        scene.play(true)
        setStatus("ready")
      })
      .catch(() => !abort.signal.aborted && setStatus("failed"))
    return () => {
      abort.abort()
      sceneRef.current?.dispose()
      sceneRef.current = undefined
    }
  }, [model])

  useEffect(() => {
    if (sizeRef.current === size) return
    sizeRef.current = size
    sceneRef.current?.setSize(size)
  }, [size])

  const toggle = () => {
    // Asking to open or close it ends the animation.
    sceneRef.current?.play(false)
    sceneRef.current?.openTo(open ? 0 : 1)
    setOpen(!open)
  }

  return (
    <div
      className={clx(
        "absolute inset-0",
        !(quiet && status !== "ready") && "bg-[#F9D3DE]"
      )}
      onKeyDown={(e) => {
        if (e.key === "Escape") onClose()
      }}
      data-testid="product-3d"
    >
      <div
        ref={hostRef}
        role="group"
        aria-label={`3D model of ${title}. Use the left and right arrow keys to turn it.`}
        tabIndex={status === "ready" ? 0 : -1}
        onKeyDown={(e) => {
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
          e.preventDefault()
          sceneRef.current?.turn(e.key === "ArrowLeft" ? -0.5 : 0.5)
        }}
        className={clx(
          "absolute inset-0 cursor-grab transition-opacity duration-500 active:cursor-grabbing",
          status === "ready" ? "opacity-100" : "opacity-0"
        )}
      />

      {status !== "ready" && !quiet && (
        <p
          role="status"
          className="absolute inset-0 flex items-center justify-center px-8 text-center text-[15px] font-medium text-ink-700"
        >
          {status === "loading"
            ? "Loading the 3D view"
            : "The 3D view can't open on this device. Close it to see the photo."}
        </p>
      )}

      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Close the 3D view and stop its animation"
        className="zb-icon-btn absolute right-3 top-3 bg-white"
      >
        <svg viewBox="0 0 20 20" className="h-5 w-5" aria-hidden="true">
          <path
            d="M5 5l10 10M15 5L5 15"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {status === "ready" && (
        <div className="pointer-events-none absolute inset-x-4 bottom-4 flex items-center justify-between gap-3">
          <span className="text-[14px] font-semibold text-ink">
            Drag to turn
          </span>
          {model.opening && (
            <button
              type="button"
              onClick={toggle}
              className="zb-btn-light zb-btn-sm pointer-events-auto"
            >
              {open ? model.opening.close : model.opening.open}
            </button>
          )}
        </div>
      )}
    </div>
  )
}

export default Viewer
