import type { GeolocationErrorCode } from "@/lib/getCurrentPosition"
import type { ApiRequestError } from "@/lib/queue-api"

export type LocationIssueType = "OUT_OF_RANGE" | GeolocationErrorCode

export type LocationIssue =
  | { type: "OUT_OF_RANGE"; distanceMeters: number; radiusMeters: number }
  | { type: GeolocationErrorCode }

const OUT_OF_RANGE_CODE = "OUT_OF_RANGE"
const LOCATION_REQUIRED_CODE = "LOCATION_REQUIRED"
const LOCATION_INVALID_CODE = "LOCATION_INVALID"

function resolveOutOfRange(error: ApiRequestError): LocationIssue | null {
  if (error.distanceMeters === undefined || error.radiusMeters === undefined) {
    return null
  }

  return {
    type: "OUT_OF_RANGE",
    distanceMeters: Math.round(error.distanceMeters),
    radiusMeters: Math.round(error.radiusMeters),
  }
}

// Maps a failed registration to the dialog to show, or null when it is not a location problem.
// The device error comes first because it explains why the server got no usable position.
export function resolveRegistrationIssue(
  error: ApiRequestError,
  deviceError: GeolocationErrorCode | null,
): LocationIssue | null {
  if (error.code === OUT_OF_RANGE_CODE) return resolveOutOfRange(error)

  const isLocationRejected =
    error.code === LOCATION_REQUIRED_CODE || error.code === LOCATION_INVALID_CODE
  if (!isLocationRejected) return null

  return { type: deviceError ?? "POSITION_UNAVAILABLE" }
}
