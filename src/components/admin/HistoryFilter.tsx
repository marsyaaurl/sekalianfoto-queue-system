
"use client"

import { RotateCcw, Search } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type {
  HistoryBooth,
  HistoryFilters,
} from "@/types/history"

interface HistoryFilterProps {
  filters: HistoryFilters
  booths: HistoryBooth[]
  onChange: (filters: HistoryFilters) => void
  onReset: () => void
}

const STATUS_OPTIONS: {
  value: HistoryFilters["status"]
  label: string
}[] = [
  { value: "", label: "Semua status" },
  { value: "waiting", label: "Menunggu" },
  { value: "in_turn", label: "Sedang berlangsung" },
  { value: "done", label: "Selesai" },
  { value: "extended", label: "Diperpanjang" },
  { value: "canceled", label: "Dibatalkan" },
  { value: "no_show", label: "Tidak hadir" },
]

const SELECT_CLASS_NAME =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"

export function HistoryFilter({
  filters,
  booths,
  onChange,
  onReset,
}: HistoryFilterProps) {
  function updateFilter<K extends keyof HistoryFilters>(
    key: K,
    value: HistoryFilters[K],
  ) {
    onChange({
      ...filters,
      [key]: value,
    })
  }

  const hasActiveFilters = Boolean(
    filters.search ||
    filters.boothId ||
    filters.date ||
    filters.status,
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="flex flex-col gap-2">
          <Label htmlFor="history-search">
            Cari nama
          </Label>

          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />

            <Input
              id="history-search"
              type="search"
              placeholder="Cari nama pelanggan..."
              value={filters.search}
              onChange={(event) =>
                updateFilter("search", event.target.value)
              }
              className="h-10 pl-9"
            />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="history-booth">
            Booth
          </Label>

          <select
            id="history-booth"
            className={SELECT_CLASS_NAME}
            value={filters.boothId}
            onChange={(event) =>
              updateFilter("boothId", event.target.value)
            }
          >
            <option value="">Semua booth</option>

            {booths.map((booth) => (
              <option key={booth.id} value={booth.id}>
                {booth.name} - {booth.branch}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="history-date">
            Tanggal
          </Label>

          <Input
            id="history-date"
            type="date"
            value={filters.date}
            onChange={(event) =>
              updateFilter("date", event.target.value)
            }
            className="h-10"
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="history-status">
            Status
          </Label>

          <select
            id="history-status"
            className={SELECT_CLASS_NAME}
            value={filters.status}
            onChange={(event) => {
              const selectedStatus = STATUS_OPTIONS.find(
                (option) => option.value === event.target.value,
              )

              updateFilter(
                "status",
                selectedStatus?.value ?? "",
              )
            }}
          >
            {STATUS_OPTIONS.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={onReset}
          disabled={!hasActiveFilters}
        >
          <RotateCcw aria-hidden="true" className="size-4" />
          Reset filter
        </Button>
      </div>
    </div>
  )
}
