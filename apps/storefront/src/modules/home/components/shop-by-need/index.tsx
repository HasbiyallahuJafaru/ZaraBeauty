import { categoryImageFor } from "@lib/content/stock-images"
import { HttpTypes } from "@medusajs/types"
import { LogoMark } from "@modules/common/components/brand"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { Stagger, StaggerItem } from "@modules/common/components/motion"
import Image from "next/image"

export default function ShopByNeed({
  categories,
}: {
  categories: HttpTypes.StoreProductCategory[]
}) {
  if (!categories.length) {
    return null
  }

  return (
    <section className="bg-petal-50 pb-16 pt-14 small:pb-24 small:pt-20">
      <div className="content-container">
        <h2 className="zb-h2 text-center">Shop by need</h2>
        <Stagger className="mt-9 grid grid-cols-2 gap-x-4 gap-y-9 small:mt-12 small:grid-cols-4 small:gap-x-8">
          {categories.slice(0, 4).map((category) => {
            const image = categoryImageFor(category)
            return (
              <StaggerItem key={category.id}>
                <LocalizedClientLink
                  href={`/categories/${category.handle}`}
                  className="group block text-center focus-visible:outline-none"
                >
                  <span className="zb-arch relative block aspect-[4/5] w-full overflow-hidden bg-petal-200 ring-brand-600 ring-offset-4 ring-offset-petal-50 group-focus-visible:ring-2">
                    {image ? (
                      <Image
                        src={image}
                        alt=""
                        fill
                        sizes="(max-width: 1024px) 50vw, 300px"
                        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                      />
                    ) : (
                      <LogoMark className="absolute left-1/2 top-1/2 h-16 w-16 -translate-x-1/2 -translate-y-1/2" />
                    )}
                  </span>
                  <span className="mt-4 block font-display text-[24px] font-semibold leading-tight text-ink underline-offset-[6px] group-hover:underline small:text-[29px]">
                    {category.name}
                  </span>
                </LocalizedClientLink>
              </StaggerItem>
            )
          })}
        </Stagger>
      </div>
    </section>
  )
}
