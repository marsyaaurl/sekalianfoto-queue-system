import { z } from "zod"

import { BOOTH_VALIDATION_MESSAGES as MESSAGES } from "@/lib/admin-messages"
import {
  COORDINATE_DECIMALS,
  LATITUDE_MAX,
  LATITUDE_MIN,
  LONGITUDE_MAX,
  LONGITUDE_MIN,
} from "@/lib/coordinate-limits"
import {
  DEFAULT_GEOFENCE_RADIUS_METERS,
  MAX_GEOFENCE_RADIUS_METERS,
  MIN_GEOFENCE_RADIUS_METERS,
} from "@/lib/geofence"

// Raw text from the form inputs.
export interface BoothLocationInput {
  latitude: string
  longitude: string
  radius: string
}

export interface BoothLocationValues {
  latitude: number | null
  longitude: number | null
  radius_meters: number
}

export type BoothLocationErrors = Partial<Record<keyof BoothLocationInput, string>>

export type BoothLocationParseResult =
  | { ok: true; data: BoothLocationValues }
  | { ok: false; errors: BoothLocationErrors }

export const DEFAULT_RADIUS_INPUT = String(DEFAULT_GEOFENCE_RADIUS_METERS)

export function formatCoordinate(value: number): string {
  return value.toFixed(COORDINATE_DECIMALS)
}

function isNumeric(text: string): boolean {
  return Number.isFinite(Number(text))
}

interface CoordinateRules {
  min: number
  max: number
  notNumberMessage: string
  outOfRangeMessage: string
}

// An empty string becomes null, which means "geofence off".
function coordinateSchema(rules: CoordinateRules) {
  return z
    .string()
    .trim()
    .refine((text) => text === "" || isNumeric(text), rules.notNumberMessage)
    .transform((text) => (text === "" ? null : Number(text)))
    .pipe(
      z
        .number()
        .min(rules.min, rules.outOfRangeMessage)
        .max(rules.max, rules.outOfRangeMessage)
        .nullable(),
    )
}

const radiusSchema = z
  .string()
  .trim()
  .min(1, MESSAGES.radiusRequired)
  .refine((text) => Number.isInteger(Number(text)), MESSAGES.radiusNotInteger)
  .transform(Number)
  .pipe(
    z
      .number()
      .min(MIN_GEOFENCE_RADIUS_METERS, MESSAGES.radiusOutOfRange)
      .max(MAX_GEOFENCE_RADIUS_METERS, MESSAGES.radiusOutOfRange),
  )

const boothLocationSchema = z
  .object({
    latitude: coordinateSchema({
      min: LATITUDE_MIN,
      max: LATITUDE_MAX,
      notNumberMessage: MESSAGES.latitudeNotNumber,
      outOfRangeMessage: MESSAGES.latitudeOutOfRange,
    }),
    longitude: coordinateSchema({
      min: LONGITUDE_MIN,
      max: LONGITUDE_MAX,
      notNumberMessage: MESSAGES.longitudeNotNumber,
      outOfRangeMessage: MESSAGES.longitudeOutOfRange,
    }),
    radius: radiusSchema,
  })
  .superRefine(({ latitude, longitude }, context) => {
    if ((latitude === null) === (longitude === null)) return

    context.addIssue({
      code: "custom",
      message: MESSAGES.coordinatesTogether,
      path: [latitude === null ? "latitude" : "longitude"],
    })
  })

export function parseBoothLocationInput(
  input: BoothLocationInput,
): BoothLocationParseResult {
  const result = boothLocationSchema.safeParse(input)

  if (result.success) {
    const { latitude, longitude, radius } = result.data
    return { ok: true, data: { latitude, longitude, radius_meters: radius } }
  }

  const { fieldErrors } = z.flattenError(result.error)
  return {
    ok: false,
    errors: {
      latitude: fieldErrors.latitude?.[0],
      longitude: fieldErrors.longitude?.[0],
      radius: fieldErrors.radius?.[0],
    },
  }
}
