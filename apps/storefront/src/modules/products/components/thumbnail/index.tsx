import { Container, clx } from "@modules/common/components/ui"
import Image from "next/image"
import React from "react"

import { LogoMark } from "@modules/common/components/brand"

type ThumbnailProps = {
  thumbnail?: string | null
  images?: { url?: string }[] | null
  size?: "small" | "medium" | "large" | "full" | "square"
  isFeatured?: boolean
  /* Shown over the main image on hover, e.g. the product in use. */
  hoverImage?: string | null
  className?: string
  alt?: string
  "data-testid"?: string
}

const Thumbnail: React.FC<ThumbnailProps> = ({
  thumbnail,
  images,
  size = "small",
  isFeatured,
  hoverImage,
  className,
  alt = "",
  "data-testid": dataTestid,
}) => {
  const initialImage = thumbnail || images?.[0]?.url

  return (
    <Container
      className={clx(
        "relative w-full overflow-hidden p-4 bg-petal-200 transition-shadow duration-500 group-hover:shadow-lift",
        className,
        {
          "aspect-[4/5]": isFeatured,
          "rounded-large": !isFeatured,
          "aspect-[9/16]": !isFeatured && size !== "square",
          "aspect-[1/1]": size === "square",
          "w-[180px]": size === "small",
          "w-[290px]": size === "medium",
          "w-[440px]": size === "large",
          "w-full": size === "full",
        }
      )}
      data-testid={dataTestid}
    >
      <ImageOrPlaceholder image={initialImage} alt={alt} />
      {hoverImage && hoverImage !== initialImage && (
        <Image
          src={hoverImage}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 object-cover object-center opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          draggable={false}
          quality={50}
          sizes="(max-width: 576px) 280px, (max-width: 768px) 360px, (max-width: 992px) 480px, 800px"
          fill
        />
      )}
    </Container>
  )
}

const ImageOrPlaceholder = ({
  image,
  alt,
}: Pick<ThumbnailProps, "alt"> & { image?: string }) => {
  return image ? (
    <Image
      src={image}
      alt={alt ?? ""}
      className="absolute inset-0 object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
      draggable={false}
      quality={50}
      sizes="(max-width: 576px) 280px, (max-width: 768px) 360px, (max-width: 992px) 480px, 800px"
      fill
    />
  ) : (
    <div className="w-full h-full absolute inset-0 flex items-center justify-center bg-petal-200">
      <LogoMark className="h-1/3" />
    </div>
  )
}

export default Thumbnail
