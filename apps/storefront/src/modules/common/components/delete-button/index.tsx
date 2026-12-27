import { deleteLineItem } from "@lib/data/cart"
import { notifyCartUpdated } from "@lib/util/cart-events"
import { clx } from "@modules/common/components/ui"
import Spinner from "@modules/common/icons/spinner"
import { useState } from "react"

const DeleteButton = ({
  id,
  children,
  className,
}: {
  id: string
  children?: React.ReactNode
  className?: string
}) => {
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async (id: string) => {
    setIsDeleting(true)
    await deleteLineItem(id)
      .then(notifyCartUpdated)
      .catch((_err) => {
        setIsDeleting(false)
      })
  }

  return (
    <div
      className={clx(
        "flex items-center justify-between text-small-regular",
        className
      )}
    >
      <button
        type="button"
        className="zb-text-btn text-[13px] text-ink-500 decoration-ink/25 decoration-1 hover:text-ink hover:decoration-ink"
        onClick={() => handleDelete(id)}
        disabled={isDeleting}
      >
        {isDeleting && <Spinner />}
        <span>{children ?? "Remove"}</span>
      </button>
    </div>
  )
}

export default DeleteButton
