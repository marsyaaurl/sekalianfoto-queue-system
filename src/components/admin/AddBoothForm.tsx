"use client"

import { useId, useState, type FormEvent } from "react"

import { BoothLocationFields } from "@/components/admin/BoothLocationFields"
import { BranchSelect } from "@/components/admin/BranchSelect"
import { FieldError } from "@/components/admin/FieldError"
import {
  FORM_INPUT_CLASS,
  FORM_LABEL_CLASS,
} from "@/components/admin/form-styles"
import { RadiusField } from "@/components/admin/RadiusField"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useCurrentLocation } from "@/hooks/useCurrentLocation"
import {
  BOOTH_FORM_MESSAGES,
  BOOTH_VALIDATION_MESSAGES,
} from "@/lib/admin-messages"
import { DEFAULT_BRANCH } from "@/lib/branches"
import {
  DEFAULT_RADIUS_INPUT,
  formatCoordinate,
  parseBoothLocationInput,
  type BoothLocationErrors,
  type BoothLocationValues,
} from "@/lib/booth-location"
import type { Coordinates } from "@/lib/getCurrentPosition"

export interface AddBoothFormValues extends BoothLocationValues {
  name: string
  branch: string
}

// radius_meters is null for a booth without coordinates, so the form falls back to the default.
export interface AddBoothFormInitialValues {
  name: string
  branch: string
  latitude: number | null
  longitude: number | null
  radius_meters: number | null
}

export type AddBoothFormMode = "create" | "edit"

export interface AddBoothFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (values: AddBoothFormValues) => void
  branches: readonly string[]
  mode?: AddBoothFormMode
  initialValues?: AddBoothFormInitialValues
  isSubmitting?: boolean
  errorMessage?: string | null
}

// Every input is held as text and parsed on submit.
interface FormFields {
  name: string
  branch: string
  latitude: string
  longitude: string
  radius: string
}

type FormErrors = BoothLocationErrors & { name?: string }

const EMPTY_VALUES: AddBoothFormInitialValues = {
  name: "",
  branch: DEFAULT_BRANCH,
  latitude: null,
  longitude: null,
  radius_meters: null,
}

const MODE_COPY: Record<
  AddBoothFormMode,
  { title: string; submitLabel: string }
> = {
  create: {
    title: BOOTH_FORM_MESSAGES.createTitle,
    submitLabel: BOOTH_FORM_MESSAGES.submitCreate,
  },
  edit: {
    title: BOOTH_FORM_MESSAGES.editTitle,
    submitLabel: BOOTH_FORM_MESSAGES.submitEdit,
  },
}

function toFields(values: AddBoothFormInitialValues): FormFields {
  return {
    name: values.name,
    branch: values.branch,
    // String() keeps the stored precision; rounding here would alter data on a plain edit.
    latitude: values.latitude === null ? "" : String(values.latitude),
    longitude: values.longitude === null ? "" : String(values.longitude),
    radius:
      values.radius_meters === null
        ? DEFAULT_RADIUS_INPUT
        : String(values.radius_meters),
  }
}

function getNameError(name: string): string | undefined {
  return name.trim() === ""
    ? BOOTH_VALIDATION_MESSAGES.nameRequired
    : undefined
}

interface AddBoothFieldsProps {
  onSubmit: (values: AddBoothFormValues) => void
  initialValues: AddBoothFormInitialValues
  branches: readonly string[]
  submitLabel: string
  isSubmitting: boolean
  errorMessage: string | null
}

// Lives inside DialogContent, which unmounts on close, so the form resets itself.
function AddBoothFields({
  onSubmit,
  initialValues,
  branches,
  submitLabel,
  isSubmitting,
  errorMessage,
}: AddBoothFieldsProps) {
  const [fields, setFields] = useState(() => toFields(initialValues))
  const [errors, setErrors] = useState<FormErrors>({})

  const nameId = useId()
  const nameErrorId = useId()

  const updateField = (field: keyof FormFields, value: string) => {
    setFields((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: undefined }))
  }

  const fillCoordinates = ({ latitude, longitude }: Coordinates) => {
    setFields((current) => ({
      ...current,
      latitude: formatCoordinate(latitude),
      longitude: formatCoordinate(longitude),
    }))
    setErrors((current) => ({
      ...current,
      latitude: undefined,
      longitude: undefined,
    }))
  }

  const location = useCurrentLocation(fillCoordinates)
  const isLocating = location.state.status === "loading"

  const updateCoordinate = (field: "latitude" | "longitude", value: string) => {
    location.dismissSuccess()
    updateField(field, value)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nameError = getNameError(fields.name)
    const locationResult = parseBoothLocationInput(fields)

    setErrors({
      name: nameError,
      ...(locationResult.ok ? {} : locationResult.errors),
    })
    if (nameError || !locationResult.ok) return

    onSubmit({
      name: fields.name.trim(),
      branch: fields.branch.trim(),
      ...locationResult.data,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5">
      <div className="grid gap-2">
        <Label htmlFor={nameId} className={FORM_LABEL_CLASS}>
          {BOOTH_FORM_MESSAGES.nameLabel}
        </Label>
        <Input
          id={nameId}
          className={FORM_INPUT_CLASS}
          placeholder={BOOTH_FORM_MESSAGES.namePlaceholder}
          value={fields.name}
          onChange={(event) => updateField("name", event.target.value)}
          aria-invalid={errors.name !== undefined}
          aria-describedby={errors.name ? nameErrorId : undefined}
        />
        {errors.name && <FieldError id={nameErrorId} message={errors.name} />}
      </div>
      <BranchSelect
        value={fields.branch}
        branches={branches}
        onChange={(value) => updateField("branch", value)}
      />
      <BoothLocationFields
        latitude={fields.latitude}
        longitude={fields.longitude}
        locationState={location.state}
        onLatitudeChange={(value) => updateCoordinate("latitude", value)}
        onLongitudeChange={(value) => updateCoordinate("longitude", value)}
        onUseCurrentLocation={location.requestLocation}
        latitudeError={errors.latitude}
        longitudeError={errors.longitude}
      />
      <RadiusField
        value={fields.radius}
        onChange={(value) => updateField("radius", value)}
        disabled={isLocating}
        error={errors.radius}
      />
      {errorMessage && (
        <p role="alert" className="text-sm text-destructive">
          {errorMessage}
        </p>
      )}
      <DialogFooter>
        <DialogClose
          render={
            <Button type="button" variant="outline" disabled={isSubmitting} />
          }
        >
          {BOOTH_FORM_MESSAGES.cancel}
        </DialogClose>
        <Button type="submit" disabled={isSubmitting}>
          {submitLabel}
        </Button>
      </DialogFooter>
    </form>
  )
}

export function AddBoothForm({
  open,
  onOpenChange,
  onSubmit,
  branches,
  mode = "create",
  initialValues = EMPTY_VALUES,
  isSubmitting = false,
  errorMessage = null,
}: AddBoothFormProps) {
  const { title, submitLabel } = MODE_COPY[mode]

  // Keep the dialog open while the request is running.
  function handleOpenChange(nextOpen: boolean) {
    if (!isSubmitting) onOpenChange(nextOpen)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-2xl">{title}</DialogTitle>
          <DialogDescription>{BOOTH_FORM_MESSAGES.subtitle}</DialogDescription>
        </DialogHeader>
        <AddBoothFields
          onSubmit={onSubmit}
          initialValues={initialValues}
          branches={branches}
          submitLabel={submitLabel}
          isSubmitting={isSubmitting}
          errorMessage={errorMessage}
        />
      </DialogContent>
    </Dialog>
  )
}
