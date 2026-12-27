"use client"

import type { PageFilm } from "@lib/content/page-pictures"
import { afterOpening } from "@lib/util/after-opening"
import { PauseIcon, PlayIcon } from "@modules/common/components/icons"
import { clx } from "@modules/common/components/ui"
import { useEffect, useRef, useState } from "react"

/*
 * A silent film that fades in over the page's picture, which is its first frame.
 * It downloads after the page has settled, one version per screen shape, and
 * rests while it is out of view. People who prefer less motion keep the picture.
 */
export default function Film({ wide, phone, about }: PageFilm) {
  const ref = useRef<HTMLVideoElement>(null)
  const [src, setSrc] = useState<string>()
  const [ready, setReady] = useState(false)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return
    return afterOpening(
      () => setSrc(matchMedia("(min-width: 1024px)").matches ? wide : phone),
      600
    )
  }, [wide, phone])

  useEffect(() => {
    const video = ref.current
    if (!video || !src) return
    const seen = new IntersectionObserver(([entry]) => {
      // Some phones refuse to play until touched: the picture stays.
      if (entry.isIntersecting && !paused) video.play().catch(() => {})
      else video.pause()
    })
    seen.observe(video)
    return () => seen.disconnect()
  }, [src, paused])

  if (!src) return null

  return (
    <>
      <div className="zb-page-hero-photo zb-page-hero-moving">
        <video
          ref={ref}
          src={src}
          muted
          loop
          playsInline
          preload="auto"
          aria-label={about}
          onPlaying={() => setReady(true)}
          className={clx(
            "transition-opacity duration-500",
            !ready && "opacity-0"
          )}
        />
      </div>
      {ready && (
        <button
          type="button"
          onClick={() => setPaused(!paused)}
          aria-label={paused ? "Play the film" : "Pause the film"}
          className="zb-icon-btn zb-page-hero-pause bg-white text-ink"
        >
          {paused ? <PlayIcon size={18} /> : <PauseIcon size={18} />}
        </button>
      )}
    </>
  )
}
