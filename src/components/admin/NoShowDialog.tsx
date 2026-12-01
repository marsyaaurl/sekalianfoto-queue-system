"use client"

import { ConfirmActionDialog } from "@/components/admin/ConfirmActionDialog"
import { NO_SHOW_MESSAGES } from "@/lib/admin-messages"

export interface NoShowDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  customerName: string
  onConfirm: () => void
  isSubmitting?: boolean
}

export function NoShowDialog({
  open,
  onOpenChange,
  customerName,
  onConfirm,
  isSubmitting = false,
}: NoShowDialogProps) {
  return (
    <ConfirmActionDialog
      open={open}
      onOpenChange={onOpenChange}
      title={NO_SHOW_MESSAGES.dialogTitle(customerName)}
      description={NO_SHOW_MESSAGES.dialogDescription}
      cancelLabel={NO_SHOW_MESSAGES.cancel}
      confirmLabel={NO_SHOW_MESSAGES.confirm}
      onConfirm={onConfirm}
      isSubmitting={isSubmitting}
    />
  )
}
