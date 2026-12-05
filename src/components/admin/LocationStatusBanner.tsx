import { CircleAlertIcon, CircleCheckIcon } from "lucide-react"

import type { CurrentLocationState } from "@/hooks/useCurrentLocation"
import {
  BOOTH_FORM_MESSAGES,
  LOCATION_ERROR_MESSAGES,
} from "@/lib/admin-messages"

export interface LocationStatusBannerProps {
  state: CurrentLocationState
}

const BANNER_CLASS = "flex items-start gap-2 rounded-lg px-3 py-2 text-xs"

// Loading is shown on the button itself, so only the two outcomes render here.
export function LocationStatusBanner({ state }: LocationStatusBannerProps) {
  if (state.status === "success") {
    return (
      <div
        role="status"
        className={`${BANNER_CLASS} bg-success-light text-success-dark`}
      >
        <CircleCheckIcon aria-hidden="true" className="size-4 shrink-0" />
        {BOOTH_FORM_MESSAGES.locationSuccess}
      </div>
    )
  }

  if (state.status === "error") {
    return (
      <div
        role="alert"
        className={`${BANNER_CLASS} bg-error-light text-error-dark`}
      >
        <CircleAlertIcon aria-hidden="true" className="size-4 shrink-0" />
        {LOCATION_ERROR_MESSAGES[state.code]}
      </div>
    )
  }

  return null
}
