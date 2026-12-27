import { StarIcon } from "@modules/common/components/icons"
import { Reveal } from "@modules/common/components/motion"

/*
 * Real customer quotes only, added with the customer's permission. Leave the
 * list empty and the section doesn't render: no invented reviews.
 */
type Testimonial = { quote: string; name: string; rating?: number }

export const testimonials: Testimonial[] = []

export default function Testimonials() {
  if (!testimonials.length) return null

  return (
    <section className="bg-petal-50 py-14 small:py-20">
      <div className="content-container">
        <h2 className="zb-h2">What clients say</h2>
        <Reveal className="mt-8 grid gap-4 small:grid-cols-3">
          {testimonials.slice(0, 3).map((t) => (
            <figure key={t.name} className="rounded-lg border border-ink/10 bg-white p-6">
              {t.rating && (
                <div className="flex text-brand-500" aria-label={`${t.rating} out of 5`}>
                  {[1, 2, 3, 4, 5].map((i) => (
                    <StarIcon key={i} size={16} filled={t.rating! >= i} />
                  ))}
                </div>
              )}
              <blockquote className="mt-3 text-[15px] leading-relaxed text-ink">&ldquo;{t.quote}&rdquo;</blockquote>
              <figcaption className="mt-4 text-[13px] font-bold text-ink-500">{t.name}</figcaption>
            </figure>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
