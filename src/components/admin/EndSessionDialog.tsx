"use client"

import { ConfirmActionDialog } from "@/components/admin/ConfirmActionDialog"

export interface EndSessionDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  queueNumber: string
  nextQueueNumber: string | null
  onConfirm: () => void
}

function buildNextTurnSentence(nextQueueNumber: string | null): string {
  if (nextQueueNumber === null) {
    return "Tidak ada antrean berikutnya."
  }
  return `Giliran berikutnya, ${nextQueueNumber}, langsung dipanggil.`
}

export function EndSessionDialog({
  open,
  onOpenChange,
  queueNumber,
  nextQueueNumber,
  onConfirm,
}: EndSessionDialogProps) {
  return (
    <ConfirmActionDialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Akhiri sesi ${queueNumber}?`}
      description={`Pastikan pelanggan sudah keluar dari booth. ${buildNextTurnSentence(nextQueueNumber)} Aksi ini tidak bisa dibatalkan.`}
      cancelLabel="Kembali"
      confirmLabel="Akhiri sesi"
      onConfirm={onConfirm}
    />
  )
}
