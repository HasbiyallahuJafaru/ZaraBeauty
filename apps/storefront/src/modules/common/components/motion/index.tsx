"use client"

import { clx } from "@modules/common/components/ui"
import React, { useEffect, useRef } from "react"

/*
 * Content that rises into place the first time it scrolls into view. The movement
 * is plain CSS (.zb-rise and .zb-cascade in globals.css), which also turns it off
 * for people who ask for less motion.
 */
const useSeen = <T extends HTMLElement>() => {
  const ref = useRef<T>(null)

  useEffect(() => {
    const element = ref.current!
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        element.dataset.seen = ""
        seen.disconnect()
      },
      { rootMargin: "0px 0px -12% 0px" }
    )
    seen.observe(element)
    return () => seen.disconnect()
  }, [])

  return ref
}

/* Fades and lifts its content in. */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  const ref = useSeen<HTMLDivElement>()

  return (
    <div
      ref={ref}
      className={clx("zb-rise", className)}
      style={delay ? { transitionDelay: `${delay}s` } : undefined}
    >
      {children}
    </div>
  )
}

/* A list whose items cascade in, one after another. */
export function Stagger({
  children,
  className,
  as: Tag = "ul",
}: {
  children: React.ReactNode
  className?: string
  as?: "ul" | "ol" | "div"
}) {
  const ref = useSeen<HTMLElement>()

  return (
    <Tag
      ref={ref as React.Ref<never>}
      className={clx("zb-cascade", className)}
    >
      {children}
    </Tag>
  )
}

export function StaggerItem({
  children,
  className,
  as: Tag = "li",
}: {
  children: React.ReactNode
  className?: string
  as?: "li" | "div"
}) {
  return <Tag className={className}>{children}</Tag>
}
