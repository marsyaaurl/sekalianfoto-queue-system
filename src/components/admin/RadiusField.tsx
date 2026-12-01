"use client"

import { useId } from "react"

import { FieldError } from "@/components/admin/FieldError"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  FORM_INPUT_CLASS,
  FORM_LABEL_CLASS,
} from "@/components/admin/form-styles"
import { BOOTH_FORM_MESSAGES } from "@/lib/admin-messages"
import { cn } from "@/lib/utils"

export interface RadiusFieldProps {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
  error?: string
}

// Leaves room for the unit suffix inside the input.
const UNIT_PADDING_CLASS = "pr-10"

export function RadiusField({
  value,
  onChange,
  disabled = false,
  error,
}: RadiusFieldProps) {
  const inputId = useId()
  const errorId = useId()
  const helpId = useId()
  const describedBy = error ? `${errorId} ${helpId}` : helpId

  return (
    <div className="grid gap-2">
      <Label htmlFor={inputId} className={FORM_LABEL_CLASS}>
        {BOOTH_FORM_MESSAGES.radiusLabel}
      </Label>
      <div className="relative">
        <Input
          id={inputId}
          type="text"
          inputMode="numeric"
          className={cn(FORM_INPUT_CLASS, UNIT_PADDING_CLASS)}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(event.target.value)}
          aria-invalid={error !== undefined}
          aria-describedby={describedBy}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-muted-foreground"
        >
          {BOOTH_FORM_MESSAGES.radiusUnit}
        </span>
      </div>
      {error && <FieldError id={errorId} message={error} />}
      <p id={helpId} className="text-xs text-muted-foreground">
        {BOOTH_FORM_MESSAGES.radiusHelp}
      </p>
    </div>
  )
}
