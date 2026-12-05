
"use client"

import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import type {
  HistoryPagination as PaginationData,
} from "@/types/history"

interface HistoryPaginationProps {
  pagination: PaginationData
  onPageChange: (page: number) => void
  onLimitChange: (limit: number) => void
  disabled?: boolean
}

const PAGE_SIZE_OPTIONS = [10, 20, 50] as const

export function HistoryPagination({
  pagination,
  onPageChange,
  onLimitChange,
  disabled = false,
}: HistoryPaginationProps) {
  const {
    page,
    limit,
    total_items,
    total_pages,
  } = pagination

  const firstItem =
    total_items === 0 || page > total_pages
      ? 0
      : (page - 1) * limit + 1

  const lastItem =
    firstItem === 0
      ? 0
      : Math.min(page * limit, total_items)

  const isFirstPage = page <= 1
  const isLastPage = page >= total_pages

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
      <p
        aria-live="polite"
        className="text-sm text-muted-foreground"
      >
        Menampilkan {firstItem}–{lastItem} dari{" "}
        {total_items} antrean
      </p>

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <Label
            htmlFor="history-page-size"
            className="text-sm text-muted-foreground"
          >
            Data per halaman
          </Label>

          <select
            id="history-page-size"
            value={limit}
            disabled={disabled}
            onChange={(event) =>
              onLimitChange(Number(event.target.value))
            }
            className="h-9 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>

        <nav
          aria-label="Pagination riwayat antrean"
          className="flex items-center gap-1"
        >
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Halaman pertama"
            disabled={disabled || isFirstPage || total_pages === 0}
            onClick={() => onPageChange(1)}
          >
            <ChevronsLeft aria-hidden="true" className="size-4" />
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Halaman sebelumnya"
            disabled={disabled || isFirstPage || total_pages === 0}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft aria-hidden="true" className="size-4" />
          </Button>

          <span className="min-w-16 px-2 text-center text-sm font-medium">
            {total_pages === 0 ? 0 : page} / {total_pages}
          </span>

          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Halaman berikutnya"
            disabled={disabled || isLastPage}
            onClick={() => onPageChange(page + 1)}
          >
            <ChevronRight aria-hidden="true" className="size-4" />
          </Button>

          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Halaman terakhir"
            disabled={disabled || isLastPage}
            onClick={() => onPageChange(total_pages)}
          >
            <ChevronsRight aria-hidden="true" className="size-4" />
          </Button>
        </nav>
      </div>
    </div>
  )
}
