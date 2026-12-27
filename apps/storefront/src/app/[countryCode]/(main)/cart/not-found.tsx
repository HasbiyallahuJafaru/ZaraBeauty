import { Metadata } from "next"

import NotFoundMessage from "@modules/common/components/not-found-message"

export const metadata: Metadata = {
  title: "Page not found",
}

export default function NotFound() {
  return <NotFoundMessage message="We couldn't find that bag. Clear your cookies and try again, or start a new one." />
}
