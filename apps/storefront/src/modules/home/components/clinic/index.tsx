import { whatsappLink } from "@lib/util/brand"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"
import { Reveal, Stagger, StaggerItem } from "@modules/common/components/motion"

// COPY: Review before shipping
const steps = [
  {
    title: "Talk to us first",
    body: "Tell us your goals, your routine and anything you're already using. A short chat on WhatsApp or at the spa.",
  },
  {
    title: "Get a routine that fits",
    body: "We'll suggest a few products, how to use them and what to expect over the first weeks. No bundles you don't need.",
  },
  {
    title: "Reorder from here",
    body: "Once you know what works, top up online. Lagos in 1-2 days, the rest of Nigeria in 3-5.",
  },
]

export default function Clinic() {
  const consult = whatsappLink("Hi Zarah Beauty, I'd like to book a consultation.")

  return (
    <section className="zb-works" aria-labelledby="works-title">
      <div className="zb-works-scene flex flex-col small:block small:min-h-[min(52vw,820px)]">
        <div className="order-2 mt-4 overflow-hidden small:mt-0 small:absolute small:inset-0">
          <div className="zb-works-photo relative aspect-[1240/1100] small:h-full small:aspect-auto">
            <Image
              src="/products-3d/family-phone.webp"
              alt=""
              fill
              sizes="(max-width: 1023px) 100vw, 1px"
              className="object-cover small:hidden"
            />
            <Image
              src="/products-3d/family-wide.webp"
              alt="The six Zarah Beauty products standing in still, dark pink water with white blossoms"
              fill
              sizes="(max-width: 1023px) 1px, 100vw"
              className="hidden object-cover object-bottom small:block"
            />
          </div>
        </div>
        <Reveal className="content-container relative pt-24 small:pt-[clamp(120px,13vw,200px)]">
          <h2
            id="works-title"
            className="zb-display !text-white text-[clamp(64px,19vw,120px)] leading-[0.84] small:text-[clamp(88px,9.4vw,150px)]"
          >
            How it
            <br />
            works
          </h2>
          <p className="mt-5 max-w-[32ch] text-[17px] leading-relaxed text-white/85 small:text-[18px]">
            Not sure where to start? Tell us your goals and we&apos;ll suggest a
            routine. The consultation is free.
          </p>
          {consult ? (
            <a
              href={consult}
              target="_blank"
              rel="noreferrer"
              className="zb-btn-light mt-7"
            >
              Book a consultation
            </a>
          ) : (
            <LocalizedClientLink href="/contact" className="zb-btn-light mt-7">
              Book a consultation
            </LocalizedClientLink>
          )}
        </Reveal>
      </div>

      <div className="content-container relative mt-6 small:mt-4">
        {/* One line runs through the three steps and draws itself on scroll. */}
        <svg
          viewBox="0 0 1200 120"
          preserveAspectRatio="none"
          fill="none"
          aria-hidden="true"
          className="zb-works-line absolute left-0 top-2 hidden h-[120px] w-full px-10 small:block"
        >
          <path
            pathLength={1}
            d="M0 92C110 92 150 28 300 28s240 74 400 74S960 20 1200 20"
            stroke="#ff5c9c"
            strokeWidth="2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <Stagger as="ol" className="relative grid gap-12 small:grid-cols-3 small:gap-14">
          {steps.map((step, i) => (
            <StaggerItem key={step.title}>
              <span
                aria-hidden="true"
                className="inline-block bg-[#3d0019] pr-7 font-display text-[112px] font-bold leading-[0.8] text-white small:text-[168px]"
              >
                {i + 1}
              </span>
              <h3 className="mt-6 font-display text-[29px] font-semibold leading-tight small:text-[34px]">
                {step.title}
              </h3>
              <p className="mt-2 max-w-[40ch] text-[16px] leading-relaxed text-white/80">
                {step.body}
              </p>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}
