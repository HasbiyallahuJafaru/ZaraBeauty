"use client"

import { HttpTypes } from "@medusajs/types"
import { LogoMark } from "@modules/common/components/brand"
import { clx } from "@modules/common/components/ui"
import Image from "next/image"
import { useRef, useState, type ReactNode } from "react"

type ImageGalleryProps = {
  images: HttpTypes.StoreProductImage[]
  /* Shown when the product has no images of its own (stock stand-in). */
  fallback?: string
  title?: string
  /* Drawn over the first image, e.g. the 3D view. */
  overlay?: ReactNode
}

/*
 * Phones: a swipeable strip with a counter (the next image peeks in).
 * Desktop: the first image in the arch frame, the rest in a two-up grid.
 */
const ImageGallery = ({ images: own, fallback, title = "Product", overlay }: ImageGalleryProps) => {
  const images: HttpTypes.StoreProductImage[] =
    own.length || !fallback
      ? own
      : [{ id: "stock", url: fallback } as HttpTypes.StoreProductImage]
  const stripRef = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState(0)

  const onScroll = () => {
    const strip = stripRef.current
    if (!strip || !strip.firstElementChild) return
    const width = (strip.firstElementChild as HTMLElement).offsetWidth
    setCurrent(Math.round(strip.scrollLeft / Math.max(width, 1)))
  }

  if (images.length === 0) {
    return (
      <div className="relative flex aspect-square flex-col items-center justify-center gap-4 overflow-hidden rounded-lg bg-petal-100 text-ink-400">
        <LogoMark className="h-20 w-20 opacity-80" />
        <span className="text-[14px] font-medium">
          Photo coming soon
        </span>
      </div>
    )
  }

  return (
    <div className="relative">
      <div
        ref={stripRef}
        onScroll={onScroll}
        className="no-scrollbar -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 small:mx-0 small:grid small:grid-cols-2 small:gap-4 small:overflow-visible small:px-0"
      >
        {images.map((image, index) => (
          <div
            key={image.id}
            id={image.id}
            className={clx(
              "relative aspect-square w-[86%] shrink-0 snap-center overflow-hidden rounded-lg bg-petal-100 small:w-auto",
              index === 0 && "small:col-span-2",
              images.length === 1 && "w-full small:aspect-[4/5]"
            )}
          >
            {/* The size the shop's cards use, so usually here already: it stands in
                while the sharp picture arrives. */}
            {!!image.url && index === 0 && (
              <Image
                src={image.url}
                loading="eager"
                alt=""
                fill
                sizes="(max-width: 1024px) 50vw, 400px"
                className="zb-settle object-cover"
              />
            )}
            {!!image.url && (
              <Image
                src={image.url}
                priority={index === 0}
                className={clx("object-cover", index === 0 && "zb-settle")}
                alt={`${title}, image ${index + 1} of ${images.length}`}
                fill
                sizes={
                  index === 0
                    ? "(max-width: 1024px) 86vw, 720px"
                    : "(max-width: 1024px) 86vw, 360px"
                }
              />
            )}
            {index === 0 && overlay}
          </div>
        ))}
      </div>

      {images.length > 1 && (
        <p
          className="zb-num mt-3 text-center text-[13px] font-bold text-ink-400 small:hidden">
          {Math.min(current + 1, images.length)} / {images.length}
        </p>
      )}
    </div>
  )
}

export default ImageGallery
