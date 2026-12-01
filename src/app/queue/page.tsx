"use client"

import { use, useEffect, useState } from "react"

import BranchLocationBadge from "@/components/cust/badge/BranchLocationBadge"
import LocationBanner from "@/components/cust/LocationBanner"
import LocationIssueDialog from "@/components/cust/LocationIssueDialog"
import QueueForm from "@/components/cust/QueueForm"
import { useQueueRegistration } from "@/hooks/useQueueRegistration"
import { getBooth, type BoothDetail } from "@/lib/queue-api"

const MISSING_BOOTH_MESSAGE =
  "Booth tidak ditemukan. Coba scan ulang QR code di booth."

interface QueuePageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export default function QueuePage({ searchParams }: QueuePageProps) {
  const params = use(searchParams)
  const idBooth = typeof params.idBooth === "string" ? params.idBooth : ""

  const [booth, setBooth] = useState<BoothDetail | null>(null)
  const [boothError, setBoothError] = useState("")
  const registration = useQueueRegistration(idBooth)

  useEffect(() => {
    if (!idBooth) return

    let isActive = true

    getBooth(idBooth)
      .then((boothData) => {
        if (isActive) setBooth(boothData)
      })
      .catch(() => {
        if (isActive) setBoothError(MISSING_BOOTH_MESSAGE)
      })

    return () => {
      isActive = false
    }
  }, [idBooth])

  const errorMessage = registration.submitError || boothError

  return (
    <div className="flex flex-1 flex-col justify-center gap-6 pb-10">
      <div className="px-2">
        <h1 className="mt-2 text-3xl font-extrabold text-accent">
          Ambil Nomor Antrean
        </h1>
        <p className="mt-2 text-muted-foreground text-sm">
          Isi data singkatmu, lalu pantau antrean dari mana saja.
        </p>
        {booth && (
          <div className="mt-4">
            <BranchLocationBadge
              boothName={booth.name}
              branch={booth.branch}
            />
          </div>
        )}
      </div>
      <LocationBanner status={registration.locationStatus} />
      {errorMessage && (
        <p role="alert" className="rounded-xl bg-error-light px-4 py-3 text-error">
          {errorMessage}
        </p>
      )}
      <QueueForm onSubmit={registration.submit} phase={registration.phase} />
      <LocationIssueDialog
        issue={registration.locationIssue}
        onRetry={registration.retryLocation}
        onClose={registration.closeLocationIssue}
      />
    </div>
  )
}
