"use client"

import { use, useEffect, useState } from "react"

import BranchLocationBadge from "@/components/cust/badge/BranchLocationBadge"
import QueueStatusBadge, {
  type QueueStatus,
} from "@/components/cust/badge/QueueStatusBadge"
import CancelDialog from "@/components/cust/CancelDialog"
import NoShowStatusCard from "@/components/cust/NoShowStatusCard"
import NotificationBanner from "@/components/cust/NotificationBanner"
import QueueCard from "@/components/cust/QueueCard"
import QueueStatusView from "@/components/cust/QueueStatusView"
import ReRegisterHint from "@/components/cust/ReRegisterHint"
import { Button } from "@/components/ui/button"
import {
  ApiRequestError,
  cancelQueue,
  getQueue,
  type QueueDetail,
  type QueueStatusValue,
} from "@/lib/queue-api"
import { useNotificationPermission } from "@/lib/use-notification-permission"
import { useProgressNotification } from "@/lib/use-progress-notification"
import { useTurnNotification } from "@/lib/use-turn-notification"

const POLL_INTERVAL_MS = 5000
// A missed turn never changes back, so there is nothing left to refresh.
const STATUSES_WITHOUT_POLLING: readonly QueueStatusValue[] = ["NO_SHOW"]
const QUEUE_NUMBER_DIGITS = 3
const LOADING_MESSAGE = "Memuat antreanmu..."
const GENERIC_ERROR_MESSAGE = "Terjadi kesalahan. Coba lagi sebentar lagi."
const AUTO_REFRESH_NOTE =
  "Halaman ini diperbarui otomatis. Kembali ke booth saat estimasi tinggal sekitar 5 menit."

// The API sends upper-case statuses; the badge component uses lower-case keys.
const BADGE_STATUS: Record<QueueStatusValue, QueueStatus> = {
  WAITING: "waiting",
  IN_TURN: "in_turn",
  DONE: "done",
  EXTENDED: "extended",
  CANCELED: "canceled",
  NO_SHOW: "no_show",
}

interface QueueStatusPageProps {
  params: Promise<{ id: string }>
}

function formatQueueNumber(boothCode: string | undefined, queueNumber: number) {
  const digits = String(queueNumber).padStart(QUEUE_NUMBER_DIGITS, "0")
  return `${boothCode ?? ""}${digits}`
}

// Loads the queue once, then refreshes it on a timer. Calling refresh() reloads right away.
function useQueueDetail(publicToken: string) {
  const [queue, setQueue] = useState<QueueDetail | null>(null)
  const [errorMessage, setErrorMessage] = useState("")
  const [refreshCount, setRefreshCount] = useState(0)

  useEffect(() => {
    let isActive = true

    const load = async () => {
      try {
        const detail = await getQueue(publicToken)
        if (!isActive) return
        setQueue(detail)
        setErrorMessage("")
        if (STATUSES_WITHOUT_POLLING.includes(detail.queueStatus)) {
          clearInterval(timer)
        }
      } catch (error) {
        if (!isActive) return
        setErrorMessage(
          error instanceof ApiRequestError
            ? error.message
            : GENERIC_ERROR_MESSAGE,
        )
      }
    }

    const timer = setInterval(load, POLL_INTERVAL_MS)
    load()

    return () => {
      isActive = false
      clearInterval(timer)
    }
  }, [publicToken, refreshCount])

  const refresh = () => setRefreshCount((count) => count + 1)

  return { queue, errorMessage, refresh }
}

export default function QueueStatusPage({ params }: QueueStatusPageProps) {
  const { id } = use(params)
  const { queue, errorMessage, refresh } = useQueueDetail(id)
  const { permission, requestPermission } = useNotificationPermission()
  const [isCancelOpen, setIsCancelOpen] = useState(false)
  const [isCancelling, setIsCancelling] = useState(false)
  const [cancelError, setCancelError] = useState("")

  useTurnNotification(queue?.queueStatus, queue?.booth.name, permission)
  useProgressNotification(queue?.peopleAhead, queue?.queueStatus)

  const handleConfirmCancel = async () => {
    setIsCancelling(true)
    setCancelError("")

    try {
      await cancelQueue(id)
    } catch (error) {
      setCancelError(
        error instanceof ApiRequestError ? error.message : GENERIC_ERROR_MESSAGE,
      )
    } finally {
      setIsCancelling(false)
      setIsCancelOpen(false)
      refresh()
    }
  }

  // A failed refresh keeps showing the last known queue; only the first load shows an error.
  if (!queue) {
    return errorMessage ? (
      <p role="alert" className="text-error">
        {errorMessage}
      </p>
    ) : (
      <p className="text-foreground/70">{LOADING_MESSAGE}</p>
    )
  }

  const queueNumber = formatQueueNumber(queue.boothCode, queue.queueNumber)

  if (queue.queueStatus === "NO_SHOW") {
    return (
      <div className="flex flex-1 flex-col gap-6">
        <div className="flex justify-center">
          <BranchLocationBadge
            boothName={queue.booth.name}
            branch={queue.booth.branch}
          />
        </div>
        <NoShowStatusCard />
        <ReRegisterHint />
      </div>
    )
  }

  if (queue.queueStatus === "IN_TURN" || queue.queueStatus === "DONE") {
    return (
      <QueueStatusView
        queueNumber={queueNumber}
        boothName={queue.booth.name}
        branch={queue.booth.branch}
        status={queue.queueStatus === "IN_TURN" ? "in_turn" : "done"}
      />
    )
  }

  return (
    <div className="flex flex-1 flex-col gap-6">
      <div className="flex justify-center">
        <BranchLocationBadge
          boothName={queue.booth.name}
          branch={queue.booth.branch}
        />
      </div>

      <QueueCard
        queueNumber={queueNumber}
        peopleAhead={queue.peopleAhead}
        estimatedMinutes={queue.estimatedWaitMinutes}
        badge={<QueueStatusBadge status={BADGE_STATUS[queue.queueStatus]} />}
      />

      <NotificationBanner
        permission={permission}
        onEnable={requestPermission}
      />

      <p className="leading-relaxed text-muted-foreground">
        {AUTO_REFRESH_NOTE}
      </p>

      {queue.queueStatus === "WAITING" && (
        <div className="mt-auto flex flex-col gap-3">
          {cancelError && (
            <p role="alert" className="text-error">
              {cancelError}
            </p>
          )}
          <Button
            type="button"
            variant="outline"
            className="h-12 w-full rounded-xl border-destructive/50 bg-card text-base font-bold text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => setIsCancelOpen(true)}
          >
            Batalkan Antrean
          </Button>
        </div>
      )}

      <CancelDialog
        open={isCancelOpen}
        onOpenChange={setIsCancelOpen}
        queueNumber={queueNumber}
        onConfirm={handleConfirmCancel}
        isLoading={isCancelling}
      />
    </div>
  )
}