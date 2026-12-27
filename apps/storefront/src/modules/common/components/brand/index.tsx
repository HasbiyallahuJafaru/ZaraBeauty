import { clx } from "@modules/common/components/ui"
import Image from "next/image"

/* The logo without its lettering, for small spaces and missing photos. */
export const LogoMark = ({ className }: { className?: string }) => (
  <Image
    src="/brand/zarah-beauty-mark-pink.svg"
    alt=""
    width={95}
    height={95}
    unoptimized
    className={clx("object-contain", className)}
  />
)

/* Decorative: every place that uses it names the shop itself. */
export const Wordmark = ({ className }: { className?: string }) => (
  <Image
    src="/brand/zarah-beauty-logo-pink.svg"
    alt=""
    width={149}
    height={89}
    unoptimized
    loading="eager"
    className={clx("h-[58px] w-auto shrink-0", className)}
  />
)
