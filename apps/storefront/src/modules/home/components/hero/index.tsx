import { whatsappLink } from "@lib/util/brand"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Tube from "./tube"

// COPY: Review before shipping. From the flyer.
const LINES = ["Glow", "without", "limits"]

/* Two copies: white on pink, and pink on blush where the headline crosses. */
const Lines = () =>
  LINES.map((line) => (
    <span key={line}>
      <span>{line} </span>
    </span>
  ))

/*
 * A colour-blocked poster. The headline crosses from hot pink into blush, and the
 * tube stands in front of it in a bed of chamomile and rosemary, under moving
 * leaf shadows. Layout and motion are in globals.css (.zb-hero*).
 */
const Hero = () => {
  const consult = whatsappLink(
    "Hi Zarah Beauty, I'd like to book a consultation."
  )

  return (
    <section className="zb-hero" aria-labelledby="hero-title">
      <div className="zb-hero-pink overflow-hidden" aria-hidden="true">
        <div className="zb-hero-light" />
        <div className="zb-hero-leaves" />
      </div>
      <h1 id="hero-title" className="zb-hero-title">
        <Lines />
      </h1>
      <div className="zb-hero-blush" aria-hidden="true">
        <div className="zb-hero-leaves" />
        <div className="zb-hero-title">
          <Lines />
        </div>
      </div>

      <Tube />

      <div className="zb-hero-copy">
        <div className="zb-hero-action">
          <p className="text-[17px] leading-snug medium:text-[19px]">
            Quality skincare, carefully prepared.
          </p>
          <div className="mt-4 flex flex-wrap gap-2 xsmall:gap-3 small:mt-4 small:gap-3">
            <LocalizedClientLink href="/store" className="zb-btn-primary px-5 xsmall:px-7 small:px-7">
              Shop now
            </LocalizedClientLink>
            {consult ? (
              <a
                href={consult}
                target="_blank"
                rel="noreferrer"
                className="zb-btn-light px-5 xsmall:px-7 small:px-7"
              >
                Book a consultation
              </a>
            ) : (
              <LocalizedClientLink href="/contact" className="zb-btn-light px-5 xsmall:px-7 small:px-7">
                Book a consultation
              </LocalizedClientLink>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
