import { getBaseURL } from "@lib/util/env"
import { Metadata, Viewport } from "next"
import { Barlow_Condensed, Rubik } from "next/font/google"
import CookieNotice from "@modules/layout/components/cookie-notice"
import OpeningCover from "@modules/layout/components/opening-cover"
import PageSweep from "@modules/layout/components/page-sweep"
import "styles/globals.css"

const sans = Rubik({
  subsets: ["latin", "latin-ext"],
  variable: "--font-sans",
  display: "swap",
})

const display = Barlow_Condensed({
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700"],
  variable: "--font-display",
  display: "swap",
})

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
  title: {
    default: "Zarah Beauty Clinic & Spa",
    template: "%s | Zarah Beauty",
  },
  description:
    "Skincare soap, body oil, creams, serum and sun care from Zarah Beauty Clinic & Spa. Delivered across Nigeria.",
}

export const viewport: Viewport = {
  themeColor: "#FFFFFF",
}

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html
      lang="en-NG"
      data-mode="light"
      data-scroll-behavior="smooth"
      className={`${sans.variable} ${display.variable}`}
      // Named here so React keeps the whole window in page changes (PageSweep).
      style={{ viewTransitionName: "root" }}
      // The opening cover sets an attribute here before React starts.
      suppressHydrationWarning
    >
      <head>
        <link rel="ucp" href="/.well-known/ucp" />
      </head>
      <body className="bg-white text-ink">
        <OpeningCover />
        <a href="#content" className="zb-skip">
          Skip to content
        </a>
        <PageSweep />
        <CookieNotice />
        <main className="relative">{props.children}</main>
      </body>
    </html>
  )
}
