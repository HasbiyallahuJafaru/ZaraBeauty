"use client"

import { afterOpening } from "@lib/util/after-opening"
import { inTurn } from "@lib/util/quiet-moment"
import { report3dError } from "@lib/util/report-3d-error"
import { clx } from "@modules/common/components/ui"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"
import type { HeroScene } from "./hero-scene"

/*
 * The tube in its bed of herbs. A still render of the same scene shows at once
 * and stays if 3D can't load; the live scene fades in over it.
 * `data-hero` on the section carries the scroll position for the CSS parallax.
 */
export default function Tube() {
  const hostRef = useRef<HTMLDivElement>(null)
  const stillRef = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const host = hostRef.current!
    const hero = host.closest<HTMLElement>(".zb-hero")!
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches
    const abort = new AbortController()
    const { signal } = abort
    let scene: HeroScene | undefined
    let frame = 0

    const follow = () => {
      frame = 0
      const { top, height } = hero.getBoundingClientRect()
      // Measured from where the hero rests under the header.
      const start = hero.offsetTop
      const progress = Math.min(Math.max((start - top) / height, 0), 1)
      hero.style.setProperty("--scroll", progress.toFixed(4))
      scene?.scrollTo(progress)
    }
    const onScroll = () => {
      frame ||= requestAnimationFrame(follow)
    }
    if (!reducedMotion) {
      window.addEventListener("scroll", onScroll, { passive: true, signal })
      // The tube turns a little towards the pointer, or as the phone is tilted.
      hero.addEventListener(
        "pointermove",
        (e) => {
          if (e.pointerType !== "mouse") return
          scene?.lookTo((e.clientX / innerWidth) * 2 - 1)
        },
        { signal }
      )
      window.addEventListener(
        "deviceorientation",
        ({ gamma }) => {
          if (gamma === null) return
          scene?.lookTo(gamma / 30)
        },
        { signal }
      )
      follow()
    }

    const start = async () => {
      const { createHeroScene } = await import("./hero-scene")
      if (signal.aborted) return
      scene = await createHeroScene(host, {
        reducedMotion,
        signal,
        // The still picture's place comes from the CSS: stand where it does.
        place: () => ({
          centre: stillRef.current!.offsetLeft / host.clientWidth,
          above: host.clientHeight - host.parentElement!.clientHeight,
        }),
      })
      if (!scene || signal.aborted) return scene?.dispose()
      if (!reducedMotion) follow()
      setReady(true)
    }
    // After the page has settled, so the headline and buttons come first.
    const cancel = afterOpening(() => {
      inTurn(start).catch(report3dError) // The still stays.
    }, 300)

    return () => {
      cancel()
      cancelAnimationFrame(frame)
      abort.abort()
      scene?.dispose()
    }
  }, [])

  return (
    <div className="zb-hero-stage" data-testid="hero-stage" data-ready={ready}>
      <div
        ref={stillRef}
        className={clx(
          "zb-hero-film transition-opacity duration-500",
          ready && "opacity-0"
        )}
      >
        <Image
          src="/products-3d/hero-tube.webp"
          alt="Hot pink and white Zarah Beauty sunscreen tube leaning in a bed of chamomile flowers and rosemary"
          fill
          preload
          sizes="(max-width: 1023px) 105vw, 1200px"
          className="object-contain"
        />
      </div>
      <div
        ref={hostRef}
        aria-hidden="true"
        className={clx(
          "zb-hero-live transition-opacity duration-500",
          !ready && "opacity-0"
        )}
      />
    </div>
  )
}
