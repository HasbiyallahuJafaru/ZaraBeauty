import { pagePictures } from "@lib/content/page-pictures"
import { treatments } from "@lib/content/treatments"
import { Reveal } from "@modules/common/components/motion"
import PageHero from "@modules/common/components/page-hero"
import { clx } from "@modules/common/components/ui"
import AskButton from "@modules/products/components/ask-button"
import Image from "next/image"

// COPY: Review before shipping
const questions = [
  "Who will carry out the procedure, and what are their qualifications?",
  "What are the risks, for someone with my health?",
  "How long is recovery, and what help will I need at home?",
  "What will it cost in total, with check-ups included?",
]

// COPY: Review before shipping, all of the text on this page.
export default function TreatmentsTemplate() {
  return (
    <>
      <PageHero
        title="Clinic treatments"
        description="Body sculpting, breast lifts and breast grafting. Every one starts with a consultation."
        picture={pagePictures.treatments}
      >
        <AskButton title="clinic treatments" className="zb-btn-primary">
          Book a consultation
        </AskButton>
      </PageHero>

      <div className="content-container flex flex-col gap-20 py-16 small:gap-32 small:py-28">
        {treatments.map((t, i) => (
          <section
            key={t.id}
            id={t.id}
            aria-labelledby={`${t.id}-title`}
            className="grid scroll-mt-28 items-center gap-8 small:grid-cols-12 small:gap-10"
          >
            <Reveal
              className={clx(
                "small:col-span-7",
                i % 2 ? "small:order-2" : undefined
              )}
            >
              <div className="zb-treatment-photo relative aspect-square overflow-hidden xsmall:aspect-[5/4]">
                <Image
                  src={t.image}
                  alt=""
                  fill
                  sizes="(max-width: 1023px) 100vw, 760px"
                  className="object-cover"
                />
              </div>
            </Reveal>
            <Reveal className="small:col-span-5">
              <h2
                id={`${t.id}-title`}
                className="zb-display text-[clamp(56px,16vw,104px)] leading-[0.86] small:text-[clamp(72px,7.2vw,120px)]"
              >
                {t.name}
              </h2>
              <p className="mt-5 max-w-[42ch] text-[17px] leading-relaxed small:text-[18px]">
                {t.body}
              </p>
              <AskButton title={`${t.name.toLowerCase()} treatment`} className="zb-btn-primary mt-7">
                Ask about this treatment
              </AskButton>
            </Reveal>
          </section>
        ))}
      </div>

      <section className="zb-works" aria-labelledby="ask-title">
        <div className="content-container grid gap-10 pt-24 small:grid-cols-12 small:pt-[clamp(120px,12vw,190px)]">
          <Reveal className="small:col-span-6">
            <h2
              id="ask-title"
              className="zb-display !text-white text-[clamp(58px,17vw,112px)] leading-[0.84] small:text-[clamp(80px,8.2vw,136px)]"
            >
              Ask us
              <br />
              anything
            </h2>
            <p className="mt-5 max-w-[42ch] text-[17px] leading-relaxed text-white/85 small:text-[18px]">
              These are medical procedures, so take your time. If you had
              another procedure in mind, tell us and we&apos;ll say whether we
              offer it.
            </p>
            <AskButton title="other treatments" className="zb-btn-light mt-7">
              Ask a question
            </AskButton>
          </Reveal>
          <Reveal className="small:col-span-6">
            <h3 className="font-display text-[29px] font-semibold leading-tight small:text-[34px]">
              Good questions to bring
            </h3>
            <ul className="mt-5">
              {questions.map((question) => (
                <li
                  key={question}
                  className="border-t border-white/25 py-5 text-[17px] leading-relaxed small:text-[19px]"
                >
                  {question}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>
    </>
  )
}
