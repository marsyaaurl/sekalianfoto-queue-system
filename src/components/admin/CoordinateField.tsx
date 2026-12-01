"use client"

import { useId } from "react"

import { FieldError } from "@/components/admin/FieldError"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  FORM_INPUT_CLASS,
  FORM_LABEL_CLASS,
} from "@/components/admin/form-styles"

export interface CoordinateFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  helpId: string
  disabled?: boolean
  error?: string
}

export function CoordinateField({
  label,
  value,
  onChange,
  helpId,
  disabled = false,
  error,
}: CoordinateFieldProps) {
  const inputId = useId()
  const errorId = useId()
  const describedBy = error ? `${errorId} ${helpId}` : helpId

  return (
    <div className="grid content-start gap-2">
      <Label htmlFor={inputId} className={FORM_LABEL_CLASS}>
        {label}
      </Label>
      <Input
        id={inputId}
        type="text"
        inputMode="decimal"
        className={FORM_INPUT_CLASS}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error !== undefined}
        aria-describedby={describedBy}
      />
      {error && <FieldError id={errorId} message={error} />}
    </div>
  )
}
