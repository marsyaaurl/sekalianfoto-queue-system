"use client"

import { useId, useState } from "react"

import { FORM_LABEL_CLASS } from "@/components/admin/form-styles"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { BOOTH_FORM_MESSAGES } from "@/lib/admin-messages"
import { BRANCH_OPTIONS } from "@/lib/branches"

export interface BranchSelectProps {
  value: string
  branches: readonly string[]
  onChange: (value: string) => void
}

const SELECT_CLASS =
  "h-11 w-full rounded-md border border-input bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
const ADD_BRANCH_VALUE = "__add_new_branch__"

function buildOptions(currentValue: string, branches: readonly string[]) {
  const options = [...new Set([...BRANCH_OPTIONS, ...branches])]
  if (currentValue && !options.includes(currentValue)) {
    options.unshift(currentValue)
  }
  return options
}

export function BranchSelect({
  value,
  branches,
  onChange,
}: BranchSelectProps) {
  const fieldId = useId()
  const [isAddingBranch, setIsAddingBranch] = useState(false)
  const [previousBranch, setPreviousBranch] = useState(value)

  const handleSelect = (selectedValue: string) => {
    if (selectedValue === ADD_BRANCH_VALUE) {
      setPreviousBranch(value)
      setIsAddingBranch(true)
      onChange("")
      return
    }

    setIsAddingBranch(false)
    onChange(selectedValue)
  }

  const cancelAddingBranch = () => {
    setIsAddingBranch(false)
    onChange(previousBranch)
  }

  return (
    <div className="grid gap-2">
      <Label htmlFor={fieldId} className={FORM_LABEL_CLASS}>
        {BOOTH_FORM_MESSAGES.branchLabel}
      </Label>
      {isAddingBranch ? (
        <div className="flex items-center gap-2">
          <Input
            id={fieldId}
            autoFocus
            required
            minLength={5}
            placeholder="Masukkan nama cabang"
            value={value}
            onChange={(event) => onChange(event.target.value)}
          />
          <Button
            type="button"
            variant="outline"
            onClick={cancelAddingBranch}
          >
            Pilih dari daftar
          </Button>
        </div>
      ) : (
        <select
          id={fieldId}
          className={SELECT_CLASS}
          value={value}
          onChange={(event) => handleSelect(event.target.value)}
        >
          {buildOptions(value, branches).map((branch) => (
            <option key={branch} value={branch}>
              {branch}
            </option>
          ))}
          <option value={ADD_BRANCH_VALUE}>Tambah cabang baru...</option>
        </select>
      )}
    </div>
  )
}
