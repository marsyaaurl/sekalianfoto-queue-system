
import QueueStatusBadge from "@/components/cust/badge/QueueStatusBadge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { HistoryEntry } from "@/types/history"

interface HistoryTableProps {
  entries: HistoryEntry[]
}

const COLUMN_HEADERS = [
  "No.",
  "Nama",
  "No. telepon",
  "Booth",
  "Tanggal",
  "Status",
] as const

const QUEUE_NUMBER_DIGITS = 3
const EMPTY_PHONE_PLACEHOLDER = "-"

const DATE_FORMATTER = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
})

function formatQueueNumber(queueNumber: number): string {
  return String(queueNumber).padStart(QUEUE_NUMBER_DIGITS, "0")
}

function formatHistoryDate(date: string): string {
  return DATE_FORMATTER.format(new Date(`${date}T00:00:00.000Z`))
}

function EmptyRow() {
  return (
    <TableRow>
      <TableCell
        colSpan={COLUMN_HEADERS.length}
        className="h-24 text-center text-muted-foreground"
      >
        Tidak ada riwayat antrean
      </TableCell>
    </TableRow>
  )
}

export function HistoryTable({ entries }: HistoryTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border">
      <Table className="text-sm">
        <TableHeader className="bg-muted">
          <TableRow>
            {COLUMN_HEADERS.map((header) => (
              <TableHead
                key={header}
                className="h-12 px-4 text-muted-foreground"
              >
                {header}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>

        <TableBody>
          {entries.length === 0 && <EmptyRow />}

          {entries.map((entry) => (
            <TableRow key={entry.id} className="h-16">
              <TableCell className="px-4 font-bold">
                {formatQueueNumber(entry.queue_number)}
              </TableCell>

              <TableCell className="px-4">
                {entry.name}
              </TableCell>

              <TableCell className="px-4">
                {entry.phone_number ?? EMPTY_PHONE_PLACEHOLDER}
              </TableCell>

              <TableCell className="px-4">
                <div className="flex flex-col gap-1">
                  <span className="font-medium">
                    {entry.booth.name}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {entry.booth.branch}
                  </span>
                </div>
              </TableCell>

              <TableCell className="px-4">
                {formatHistoryDate(entry.date)}
              </TableCell>

              <TableCell className="px-4">
                <QueueStatusBadge status={entry.queue_status} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
