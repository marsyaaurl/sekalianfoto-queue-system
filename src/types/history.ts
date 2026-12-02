
import type { QueueStatus } from "@/components/cust/badge/QueueStatusBadge"

export interface HistoryBooth {
  id: string
  name: string
  branch: string
}

export interface HistoryEntry {
  id: string
  queue_number: number
  name: string
  phone_number: string | null
  date: string
  queue_status: QueueStatus
  created_at: string
  booth: HistoryBooth
}

export interface HistoryPagination {
  page: number
  limit: number
  total_items: number
  total_pages: number
}

export interface HistoryResponse {
  message: string
  data: HistoryEntry[]
  pagination: HistoryPagination
}

export interface HistoryFilters {
  search: string
  boothId: string
  date: string
  status: QueueStatus | ""
}
