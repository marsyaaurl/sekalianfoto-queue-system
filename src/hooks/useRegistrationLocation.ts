import { useCallback, useEffect, useRef, useState } from "react"

import {
  getCurrentPosition,
  GeolocationError,
  type Coordinates,
  type GeolocationErrorCode,
} from "@/lib/getCurrentPosition"

export type LocationOutcome =
  | { ok: true; coordinates: Coordinates }
  | { ok: false; code: GeolocationErrorCode }

export type RegistrationLocationStatus = "loading" | "ready" | "failed"

interface Reading {
  outcome: LocationOutcome
  takenAt: number
}

// A position older than this may no longer match where the customer stands.
const STALE_LOCATION_MS = 60_000

async function readLocation(): Promise<LocationOutcome> {
  try {
    return { ok: true, coordinates: await getCurrentPosition() }
  } catch (error) {
    const code =
      error instanceof GeolocationError ? error.code : "POSITION_UNAVAILABLE"
    return { ok: false, code }
  }
}

function toStatus(reading: Reading | null): RegistrationLocationStatus {
  if (!reading) return "loading"
  return reading.outcome.ok ? "ready" : "failed"
}

// Coordinates live in memory only: never stored, logged or put in a URL.
export function useRegistrationLocation() {
  const [reading, setReading] = useState<Reading | null>(null)
  const readingRef = useRef<Reading | null>(null)
  const pendingRef = useRef<Promise<LocationOutcome> | null>(null)
  // Only the newest request may update state, so an older answer cannot overwrite it.
  const latestRequestRef = useRef(0)
  const isMountedRef = useRef(true)

  const startRequest = useCallback((): Promise<LocationOutcome> => {
    const requestId = ++latestRequestRef.current

    const request = readLocation().then((outcome) => {
      if (requestId !== latestRequestRef.current) return outcome

      const nextReading = { outcome, takenAt: Date.now() }
      readingRef.current = nextReading
      pendingRef.current = null
      if (isMountedRef.current) setReading(nextReading)
      return outcome
    })

    readingRef.current = null
    pendingRef.current = request
    return request
  }, [])

  const refresh = useCallback((): Promise<LocationOutcome> => {
    setReading(null)
    return startRequest()
  }, [startRequest])

  useEffect(() => {
    isMountedRef.current = true
    startRequest()

    return () => {
      isMountedRef.current = false
    }
  }, [startRequest])

  // Resolves with a usable reading: waits for a pending one and renews a stale one.
  // A failed reading is returned as is, because registration must not depend on location.
  const getLocationForSubmit = useCallback((): Promise<LocationOutcome> => {
    if (pendingRef.current) return pendingRef.current

    const current = readingRef.current
    if (!current) return refresh()

    const isStale = Date.now() - current.takenAt > STALE_LOCATION_MS
    if (current.outcome.ok && isStale) return refresh()

    return Promise.resolve(current.outcome)
  }, [refresh])

  return {
    status: toStatus(reading),
    refresh,
    getLocationForSubmit,
  }
}
