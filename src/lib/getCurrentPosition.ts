export type GeolocationErrorCode =
  | "PERMISSION_DENIED"
  | "POSITION_UNAVAILABLE"
  | "TIMEOUT"
  | "UNSUPPORTED"

export interface Coordinates {
  latitude: number
  longitude: number
  // Radius of uncertainty in meters, as reported by the device.
  accuracy: number
}

export class GeolocationError extends Error {
  readonly code: GeolocationErrorCode

  constructor(code: GeolocationErrorCode) {
    super(code)
    this.name = "GeolocationError"
    this.code = code
  }
}

const GEOLOCATION_TIMEOUT_MS = 10_000

// maximumAge 0 forces a fresh fix; a cached position could be from another place.
const POSITION_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  timeout: GEOLOCATION_TIMEOUT_MS,
  maximumAge: 0,
}

function toGeolocationError(error: GeolocationPositionError): GeolocationError {
  if (error.code === error.PERMISSION_DENIED) {
    return new GeolocationError("PERMISSION_DENIED")
  }
  if (error.code === error.TIMEOUT) return new GeolocationError("TIMEOUT")
  return new GeolocationError("POSITION_UNAVAILABLE")
}

export function getCurrentPosition(): Promise<Coordinates> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new GeolocationError("UNSUPPORTED"))
      return
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({
          latitude: coords.latitude,
          longitude: coords.longitude,
          accuracy: coords.accuracy,
        }),
      (error) => reject(toGeolocationError(error)),
      POSITION_OPTIONS,
    )
  })
}
