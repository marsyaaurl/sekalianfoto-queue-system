"use client"

import { useId } from "react"

import { FORM_LABEL_CLASS } from "@/components/admin/form-styles"
import { Label } from "@/components/ui/label"
import { BOOTH_FORM_MESSAGES } from "@/lib/admin-messages"
import { BRANCH_OPTIONS } from "@/lib/branches"

export interface BranchSelectProps {
  value: string
  onChange: (value: string) => void
}

// No shadcn Select is installed, so this is a native select styled like Input.
const SELECT_CLASS =
  "h-11 w-full rounded-md border border-input bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

// A booth saved with a branch outside the list must keep its value when edited.
function buildOptions(currentValue: string): readonly string[] {
  return BRANCH_OPTIONS.includes(currentValue)
    ? BRANCH_OPTIONS
    : [currentValue, ...BRANCH_OPTIONS]
}

export function BranchSelect({ value, onChange }: BranchSelectProps) {
  const selectId = useId()

  return (
    <div className="grid gap-2">
      <Label htmlFor={selectId} className={FORM_LABEL_CLASS}>
        {BOOTH_FORM_MESSAGES.branchLabel}
      </Label>
      <select
        id={selectId}
        className={SELECT_CLASS}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {buildOptions(value).map((branch) => (
          <option key={branch} value={branch}>
            {branch}
          </option>
        ))}
      </select>
    </div>
  )
}
