import LocalizedClientLink from "@modules/common/components/localized-client-link"

const linkClass =
  "font-semibold text-ink underline underline-offset-4 hover:text-brand-600"

const Help = () => (
  <section className="border-t border-ink/10 pt-5 text-[14px]">
    <h2 className="text-[15px] font-bold text-ink">Need help?</h2>
    <p className="mt-1 text-ink-500">
      Have your order number ready when you get in touch.
    </p>
    <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
      <li>
        <LocalizedClientLink href="/contact" className={linkClass}>
          Contact us
        </LocalizedClientLink>
      </li>
      <li>
        <LocalizedClientLink href="/returns" className={linkClass}>
          Returns
        </LocalizedClientLink>
      </li>
    </ul>
  </section>
)

export default Help
