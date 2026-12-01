import { useState } from "react"
import { useRouter } from "next/navigation"

import {
  useRegistrationLocation,
  type LocationOutcome,
} from "@/hooks/useRegistrationLocation"
import {
  resolveRegistrationIssue,
  type LocationIssue,
} from "@/lib/resolve-registration-issue"
import { ApiRequestError, createQueue } from "@/lib/queue-api"

export type RegistrationPhase = "idle" | "locating" | "submitting"

export interface RegistrationFormData {
  name: string
  phone_number?: string
}

const MISSING_BOOTH_MESSAGE =
  "Booth tidak ditemukan. Coba scan ulang QR code di booth."
const GENERIC_ERROR_MESSAGE = "Terjadi kesalahan. Coba lagi sebentar lagi."

function getDeviceError(outcome: LocationOutcome) {
  return outcome.ok ? null : outcome.code
}

// Owns the registration flow: wait for the location, send it, and explain location problems.
export function useQueueRegistration(idBooth: string) {
  const router = useRouter()
  const location = useRegistrationLocation()
  const [phase, setPhase] = useState<RegistrationPhase>("idle")
  const [submitError, setSubmitError] = useState("")
  const [locationIssue, setLocationIssue] = useState<LocationIssue | null>(null)

  const showFailure = (error: unknown, outcome: LocationOutcome) => {
    const issue =
      error instanceof ApiRequestError
        ? resolveRegistrationIssue(error, getDeviceError(outcome))
        : null

    if (issue) {
      setLocationIssue(issue)
      return
    }
    setSubmitError(
      error instanceof ApiRequestError ? error.message : GENERIC_ERROR_MESSAGE,
    )
  }

  const submit = async (data: RegistrationFormData) => {
    if (phase !== "idle") return

    if (!idBooth) {
      setSubmitError(MISSING_BOOTH_MESSAGE)
      return
    }

    setSubmitError("")
    setPhase("locating")
    const outcome = await location.getLocationForSubmit()

    setPhase("submitting")
    try {
      const queue = await createQueue(
        {
          name: data.name,
          phoneNumber: data.phone_number,
          location: outcome.ok ? outcome.coordinates : undefined,
        },
        idBooth,
      )
      router.push(`/queue/${queue.publicToken}`)
    } catch (error) {
      showFailure(error, outcome)
      setPhase("idle")
    }
  }

  const closeLocationIssue = () => setLocationIssue(null)

  const retryLocation = () => {
    closeLocationIssue()
    location.refresh()
  }

  return {
    phase,
    submitError,
    locationStatus: location.status,
    locationIssue,
    submit,
    closeLocationIssue,
    retryLocation,
  }
}
