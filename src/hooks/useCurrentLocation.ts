import { useEffect, useRef, useState } from "react"

import {
  getCurrentPosition,
  GeolocationError,
  type Coordinates,
  type GeolocationErrorCode,
} from "@/lib/getCurrentPosition"

export type CurrentLocationState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success" }
  | { status: "error"; code: GeolocationErrorCode }

const IDLE_STATE: CurrentLocationState = { status: "idle" }
const LOADING_STATE: CurrentLocationState = { status: "loading" }
const SUCCESS_STATE: CurrentLocationState = { status: "success" }

function toErrorState(error: unknown): CurrentLocationState {
  const code =
    error instanceof GeolocationError ? error.code : "POSITION_UNAVAILABLE"
  return { status: "error", code }
}

export function useCurrentLocation(onLocated: (coordinates: Coordinates) => void) {
  const [state, setState] = useState<CurrentLocationState>(IDLE_STATE)
  // A request can outlive the component (e.g. the dialog closes), so its result
  // must be dropped instead of updating state that no longer exists.
  const isMountedRef = useRef(true)

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  const requestLocation = async () => {
    setState(LOADING_STATE)

    try {
      const coordinates = await getCurrentPosition()
      if (!isMountedRef.current) return
      onLocated(coordinates)
      setState(SUCCESS_STATE)
    } catch (error) {
      if (!isMountedRef.current) return
      setState(toErrorState(error))
    }
  }

  const dismissSuccess = () => {
    setState((current) => (current.status === "success" ? IDLE_STATE : current))
  }

  return { state, requestLocation, dismissSuccess }
}
