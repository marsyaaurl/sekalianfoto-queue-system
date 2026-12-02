
"use client"

import { HistoryFilter } from "@/components/admin/HistoryFilter"
import { HistoryTable } from "@/components/admin/HistoryTable"
import { HistoryPagination } from "@/components/admin/HistoryPagination"
import { Button } from "@/components/ui/button"
import { useHistory } from "@/hooks/useHistory"
import { useBooths } from "@/hooks/useBooths"

const SKELETON_ROW_COUNT = 5

function HistoryTableSkeleton() {
  return (
    <div
      role="status"
      className="overflow-hidden rounded-xl border"
    >
      <span className="sr-only">
        Memuat riwayat antrean...
      </span>

      {Array.from(
        { length: SKELETON_ROW_COUNT },
        (_, index) => (
          <div
            key={index}
            className="h-16 animate-pulse border-b bg-muted/50 last:border-b-0"
          />
        ),
      )}
    </div>
  )
}

interface LoadErrorProps {
  message: string
  onRetry: () => void
}

function LoadError({
  message,
  onRetry,
}: LoadErrorProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-start gap-3 rounded-xl border p-6"
    >
      <p className="text-destructive">
        {message}
      </p>

      <Button
        type="button"
        variant="outline"
        onClick={onRetry}
      >
        Coba lagi
      </Button>
    </div>
  )
}

export default function AdminHistoryPage() {
  const history = useHistory()

  const {
    booths,
    loadStatus: boothStatus,
    loadError: boothError,
    retry: retryBooths,
  } = useBooths()

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold">
          Riwayat Antrean
        </h1>

        <p className="text-sm text-muted-foreground">
          Lihat dan cari riwayat antrean pelanggan.
        </p>
      </div>

      <HistoryFilter
        filters={history.filters}
        booths={booths}
        onChange={history.updateFilters}
        onReset={history.resetFilters}
      />

      {boothStatus === "loading" && (
        <p
          role="status"
          className="text-sm text-muted-foreground"
        >
          Memuat daftar booth...
        </p>
      )}

      {boothStatus === "error" && (
        <LoadError
          message={boothError}
          onRetry={retryBooths}
        />
      )}

      {history.loadStatus === "loading" && (
        <HistoryTableSkeleton />
      )}

      {history.loadStatus === "error" && (
        <LoadError
          message={history.loadError}
          onRetry={history.retry}
        />
      )}

      {history.loadStatus === "ready" && (
        <>
          <HistoryTable
            entries={history.entries}
          />

          <HistoryPagination
            pagination={history.pagination}
            onPageChange={history.changePage}
            onLimitChange={history.changeLimit}
          />
        </>
      )}
    </div>
  )
}