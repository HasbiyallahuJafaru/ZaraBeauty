"use client"

import { productStill, type ProductModel } from "@lib/content/product-models"
import { afterOpening } from "@lib/util/after-opening"
import { AT_CENTRE, inTurn } from "@lib/util/quiet-moment"
import { report3dError } from "@lib/util/report-3d-error"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { PauseIcon, PlayIcon } from "@modules/common/components/icons"
import { clx } from "@modules/common/components/ui"
import type { ProductScene } from "@modules/products/components/product-3d/product-scene"
import AskButton from "@modules/products/components/ask-button"
import QuickAdd from "@modules/products/components/quick-add"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"

type Size = { id: string; title: string; price: string; inStock: boolean }

export type StageProduct = {
  handle: string
  model: ProductModel
  /* Empty until the store sells it. */
  sizes: Size[]
}

const firstSize = ({ sizes }: StageProduct): Size | undefined =>
  sizes.find((s) => s.inStock) ?? sizes[0]

const WIDE = "(min-width: 1024px)"

/*
 * Pick a product to put it on the shelf, where it plays its own small animation.
 * The still picture is a render of the same scene, so the swap to 3D is hard to
 * notice.
 */
export default function Stage({ items }: { items: StageProduct[] }) {
  const hostRef = useRef<HTMLDivElement>(null)
  const sceneRef = useRef<ProductScene | undefined>(undefined)
  const [ready, setReady] = useState(false)
  const [paused, setPaused] = useState(false)
  const [item, setItem] = useState(items[0])
  const [size, setSize] = useState(() => firstSize(items[0]))
  const shown = useRef({ model: item.model, size: size?.title })
  const { handle, model, sizes } = item
  const { title } = model

  useEffect(() => {
    const host = hostRef.current!

    const abort = new AbortController()
    const { signal } = abort
    const wide = matchMedia(WIDE)
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches

    const start = async () => {
      const { createProductScene } = await import(
        "@modules/products/components/product-3d/product-scene"
      )
      if (signal.aborted) return
      const first = shown.current
      const scene = await createProductScene(host, first.model, {
        size: first.size,
        reducedMotion,
        signal,
        shift: () => (wide.matches ? 0.21 : 0),
        awake: AT_CENTRE,
      })
      if (!scene) return
      if (signal.aborted) return scene.dispose()
      sceneRef.current = scene
      // Someone may have picked another product while this one loaded.
      if (shown.current !== first)
        await scene.show(shown.current.model, shown.current.size)
      setReady(true)
    }

    // Three.js and the model wait until the section is a screen away, and the
    // hero's scene is built first.
    let cancel = () => {}
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        near.disconnect()
        cancel = afterOpening(() => {
          inTurn(start).catch(report3dError) // The still picture stays.
        }, 300)
      },
      { rootMargin: "100% 0px" }
    )
    near.observe(host)

    return () => {
      abort.abort()
      near.disconnect()
      cancel()
      sceneRef.current?.dispose()
      sceneRef.current = undefined
      setReady(false)
    }
  }, [])

  useEffect(() => {
    if (ready) sceneRef.current?.play(!paused)
  }, [ready, paused])

  const chooseSize = (next: Size) => {
    setSize(next)
    shown.current = { model, size: next.title }
    sceneRef.current?.setSize(next.title)
  }

  const chooseProduct = (next: StageProduct) => {
    const nextSize = firstSize(next)
    setItem(next)
    setSize(nextSize)
    shown.current = { model: next.model, size: nextSize?.title }
    // If the model can't load, fall back to the still picture.
    sceneRef.current
      ?.show(next.model, nextSize?.title)
      .catch(() => setReady(false))
  }

  return (
    <section
      aria-labelledby="jar-stage-title"
      className="bg-brand-100 [overflow-anchor:none] small:bg-[#F9D3DE]"
    >
      <div className="relative small:flex small:min-h-[calc(100dvh-76px)] small:items-center">
        <div className="relative h-[430px] overflow-hidden xsmall:h-[520px] small:absolute small:inset-0 small:h-auto">
          <Image
            src={productStill(handle, "phone")}
            alt={`${title}. ${model.alt}`}
            fill
            sizes="(max-width: 1023px) 100vw, 1px"
            className="object-cover small:hidden"
          />
          <Image
            src={productStill(handle, "wide")}
            alt={`${title}. ${model.alt}`}
            fill
            sizes="(max-width: 1023px) 1px, 100vw"
            className="hidden object-cover small:block"
          />
          <div
            ref={hostRef}
            role="group"
            aria-label={`3D model of ${title}. Use the left and right arrow keys to turn it.`}
            aria-hidden={!ready}
            tabIndex={ready ? 0 : -1}
            onKeyDown={(e) => {
              if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
              e.preventDefault()
              sceneRef.current?.turn(e.key === "ArrowLeft" ? -0.5 : 0.5)
            }}
            className={clx(
              "absolute inset-0 cursor-grab outline-offset-[-6px] transition-opacity duration-700 active:cursor-grabbing",
              !ready && "pointer-events-none opacity-0"
            )}
            data-testid="jar-stage"
          />
          {ready && (
            <button
              type="button"
              onClick={() => setPaused(!paused)}
              aria-label={paused ? "Play the animation" : "Pause the animation"}
              className="zb-icon-btn absolute bottom-4 right-4 bg-white motion-reduce:hidden small:bottom-8 small:right-8"
            >
              {paused ? <PlayIcon size={18} /> : <PauseIcon size={18} />}
            </button>
          )}
        </div>

        <div className="content-container pointer-events-none relative w-full pb-20 pt-10 small:py-24">
          <div className="pointer-events-auto w-full small:max-w-[430px] medium:max-w-[500px]">
            <h2
              id="jar-stage-title"
              className="zb-display text-[46px] leading-[0.98] small:text-[52px] medium:text-[60px]"
            >
              {title}
            </h2>
            <p className="mt-4 max-w-[36ch] text-[17px] leading-relaxed text-ink-700 small:text-[18px]">
              {model.blurb}
            </p>
            <dl className="mt-5 max-w-[460px] border-t border-ink/15">
              {model.details.map((detail) => (
                <div
                  key={detail.title}
                  className="grid grid-cols-[104px_1fr] gap-4 border-b border-ink/15 py-3 text-[15px] leading-snug"
                >
                  <dt className="font-semibold text-brand-700">{detail.title}</dt>
                  <dd className="text-ink">{detail.text}</dd>
                </div>
              ))}
            </dl>

            {sizes.length > 1 && (
              <fieldset className="mt-7">
                <legend className="mb-3 text-[13px] font-bold text-ink">
                  Size
                </legend>
                <div className="flex gap-2">
                  {sizes.map((s) => (
                    <label key={s.id} className="flex-1 cursor-pointer">
                      <input
                        type="radio"
                        name="jar-stage-size"
                        value={s.id}
                        checked={s.id === size?.id}
                        onChange={() => chooseSize(s)}
                        className="peer sr-only"
                      />
                      <span className="flex h-11 items-center justify-center rounded-md border border-ink/20 bg-white text-[14px] font-semibold text-ink transition-colors duration-200 hover:border-ink peer-checked:border-ink peer-checked:bg-brand-200 peer-focus-visible:ring-4 peer-focus-visible:ring-white">
                        {s.title}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            {size ? (
              <>
                <div className="mt-6 flex items-center gap-5">
                  <p
                    aria-live="polite"
                    className="zb-num shrink-0 text-[26px] font-bold text-ink"
                  >
                    {size.price}
                  </p>
                  <QuickAdd
                    key={size.id}
                    handle={handle}
                    title={`${title}, ${size.title}`}
                    variantId={size.id}
                    inStock={size.inStock}
                    primary
                  />
                </div>
                <LocalizedClientLink
                  href={`/products/${handle}`}
                  className="zb-text-btn mt-6"
                >
                  See full details
                </LocalizedClientLink>
              </>
            ) : (
              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
                <p className="text-[17px] font-semibold text-ink">
                  Price on request
                </p>
                <AskButton title={title} className="zb-btn-primary zb-btn-lg" />
              </div>
            )}

            <fieldset className="mt-9">
              <legend className="mb-3 text-[13px] font-bold text-ink">
                Our products
              </legend>
              <div className="flex gap-2 xsmall:gap-2.5">
                {items.map((other) => (
                  <label
                    key={other.handle}
                    title={other.model.title}
                    className="relative min-w-0 max-w-[72px] flex-1 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="jar-stage-product"
                      value={other.handle}
                      checked={other === item}
                      onChange={() => chooseProduct(other)}
                      aria-label={other.model.title}
                      className="peer sr-only"
                    />
                    <span className="relative block aspect-[4/5] overflow-hidden rounded-[16px_4px_16px_4px] border-2 border-white bg-white transition-colors duration-200 hover:border-brand-300 peer-checked:border-brand peer-focus-visible:ring-4 peer-focus-visible:ring-white">
                      <Image
                        src={productStill(other.handle, "card")}
                        alt=""
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        </div>
      </div>
    </section>
  )
}
