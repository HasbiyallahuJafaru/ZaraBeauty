import { Metadata } from "next"

import TreatmentsTemplate from "@modules/clinic/treatments"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = {
  title: "Clinic treatments",
  description:
    "Body sculpting, breast lifts and breast grafting at Zarah Beauty Clinic & Spa. Every treatment starts with a consultation.",
}

export default function TreatmentsPage() {
  return <TreatmentsTemplate />
}
