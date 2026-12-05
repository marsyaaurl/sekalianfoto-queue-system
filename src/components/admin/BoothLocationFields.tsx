"use client"

import { Loader2Icon, LocateFixedIcon } from "lucide-react"
import { useId } from "react"

import { CoordinateField } from "@/components/admin/CoordinateField"
import { FORM_LABEL_CLASS } from "@/components/admin/form-styles"
import { LocationStatusBanner } from "@/components/admin/LocationStatusBanner"
import { Button } from "@/components/ui/button"
import type { CurrentLocationState } from "@/hooks/useCurrentLocation"
import { BOOTH_FORM_MESSAGES } from "@/lib/admin-messages"

export interface BoothLocationFieldsProps {
  latitude: string
  longitude: string
  locationState: CurrentLocationState
  onLatitudeChange: (value: string) => void
  onLongitudeChange: (value: string) => void
  onUseCurrentLocation: () => void
  latitudeError?: string
  longitudeError?: string
}

export function BoothLocationFields({
  latitude,
  longitude,
  locationState,
  onLatitudeChange,
  onLongitudeChange,
  onUseCurrentLocation,
  latitudeError,
  longitudeError,
}: BoothLocationFieldsProps) {
  const helpId = useId()
  const isLocating = locationState.status === "loading"

  return (
    <div className="grid gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className={FORM_LABEL_CLASS}>{BOOTH_FORM_MESSAGES.locationLabel}</p>
        <Button
          type="button"
          variant="outline"
          disabled={isLocating}
          aria-busy={isLocating}
          onClick={onUseCurrentLocation}
        >
          {isLocating ? (
            <Loader2Icon aria-hidden="true" className="animate-spin" />
          ) : (
            <LocateFixedIcon aria-hidden="true" />
          )}
          {isLocating
            ? BOOTH_FORM_MESSAGES.locating
            : BOOTH_FORM_MESSAGES.useCurrentLocation}
        </Button>
      </div>

      <LocationStatusBanner state={locationState} />

      <div className="grid grid-cols-2 gap-3">
        <CoordinateField
          label={BOOTH_FORM_MESSAGES.latitudeLabel}
          value={latitude}
          onChange={onLatitudeChange}
          helpId={helpId}
          disabled={isLocating}
          error={latitudeError}
        />
        <CoordinateField
          label={BOOTH_FORM_MESSAGES.longitudeLabel}
          value={longitude}
          onChange={onLongitudeChange}
          helpId={helpId}
          disabled={isLocating}
          error={longitudeError}
        />
      </div>
      <p id={helpId} className="text-xs text-muted-foreground">
        {BOOTH_FORM_MESSAGES.coordinatesHelp}
      </p>
    </div>
  )
}
