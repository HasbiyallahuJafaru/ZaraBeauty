import { treatments } from "@lib/content/treatments"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Reveal, Stagger, StaggerItem } from "@modules/common/components/motion"
import Image from "next/image"

/* The clinic side of the business, for people who came for the products. */
export default function Treatments() {
  return (
    <section
      aria-labelledby="treatments-title"
      className="overflow-hidden pb-20 pt-10 small:pb-32 small:pt-12"
    >
      <div className="content-container">
        <Reveal className="flex flex-col gap-6 small:flex-row small:items-end small:justify-between">
          <div>
            <h2
              id="treatments-title"
              className="zb-display text-[clamp(60px,17vw,112px)] leading-[0.84] small:text-[clamp(84px,8.6vw,140px)]"
            >
              Inside
              <br />
              the clinic
            </h2>
            {/* COPY: Review before shipping */}
            <p className="mt-5 max-w-[44ch] text-[17px] leading-relaxed small:text-[18px]">
              We&apos;re a clinic as well as a shop. Talk to us about body
              sculpting, breast lifts and breast grafting.
            </p>
          </div>
          <LocalizedClientLink
            href="/treatments"
            className="zb-btn-primary shrink-0 self-start small:self-end"
          >
            See all treatments
          </LocalizedClientLink>
        </Reveal>

        <Stagger
          as="ul"
          className="no-scrollbar -mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 small:mx-0 small:mt-14 small:grid small:grid-cols-3 small:gap-8 small:overflow-visible small:px-0"
        >
          {treatments.map((t) => (
            <StaggerItem
              key={t.id}
              className="w-[76%] shrink-0 snap-center small:w-auto"
            >
              <LocalizedClientLink
                href={`/treatments#${t.id}`}
                className="group block focus-visible:outline-none"
              >
                <span className="zb-arch relative block aspect-[4/5] overflow-hidden bg-petal-200 ring-brand-600 ring-offset-4 ring-offset-white group-focus-visible:ring-2">
                  <Image
                    src={t.image}
                    alt=""
                    fill
                    sizes="(max-width: 1023px) 76vw, 420px"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                  />
                </span>
                <span className="mt-5 block font-display text-[30px] font-semibold leading-tight underline-offset-[6px] group-hover:underline small:text-[36px]">
                  {t.name}
                </span>
                <span className="mt-1 block text-[16px] text-ink-500">
                  {t.summary}
                </span>
              </LocalizedClientLink>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  )
}
