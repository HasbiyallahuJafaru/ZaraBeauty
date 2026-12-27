import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Transition,
  TransitionChild,
} from "@headlessui/react"
import { ModalProvider, useModal } from "@lib/context/modal-context"
import { CloseIcon } from "@modules/common/components/icons"
import React, { Fragment } from "react"

type ModalProps = {
  isOpen: boolean
  close: () => void
  children: React.ReactNode
  "data-testid"?: string
}

const Modal = ({
  isOpen,
  close,
  children,
  "data-testid": dataTestId,
}: ModalProps) => {
  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-[75]" onClose={close}>
        <TransitionChild
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-ink/40" />
        </TransitionChild>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <TransitionChild
              as={Fragment}
              enter="ease-out duration-200"
              enterFrom="opacity-0 translate-y-2"
              enterTo="opacity-100 translate-y-0"
              leave="ease-in duration-150"
              leaveFrom="opacity-100 translate-y-0"
              leaveTo="opacity-0 translate-y-2"
            >
              <DialogPanel
                data-testid={dataTestId}
                className="w-full max-w-xl rounded-lg bg-white p-5 text-left text-ink shadow-[0_24px_48px_-24px_rgba(26,18,32,0.35)] small:p-7"
              >
                <ModalProvider close={close}>{children}</ModalProvider>
              </DialogPanel>
            </TransitionChild>
          </div>
        </div>
      </Dialog>
    </Transition>
  )
}

const Title: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { close } = useModal()

  return (
    <div className="mb-5 flex items-center justify-between gap-4">
      <DialogTitle className="zb-h3">{children}</DialogTitle>
      <button
        type="button"
        onClick={close}
        aria-label="Close"
        className="zb-icon-btn -mr-2"
        data-testid="close-modal-button"
      >
        <CloseIcon size={20} />
      </button>
    </div>
  )
}

Modal.Title = Title

export default Modal
