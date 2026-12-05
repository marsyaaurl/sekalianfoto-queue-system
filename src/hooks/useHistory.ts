
"use client"

import { useEffect, useState } from "react"

import type {
  HistoryEntry,
  HistoryFilters,
  HistoryPagination,
  HistoryResponse,
} from "@/types/history"

export type HistoryLoadStatus =
  | "loading"
  | "ready"
  | "error"

const HISTORY_ENDPOINT = "/api/queue/history"
const DEFAULT_PAGE = 1
const DEFAULT_LIMIT = 20
const SEARCH_DEBOUNCE_MS = 500

const DEFAULT_FILTERS: HistoryFilters = {
  search: "",
  boothId: "",
  date: "",
  status: "",
}

function buildHistoryQuery(
  filters: HistoryFilters,
  page: number,
  limit: number,
): string {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  })

  const search = filters.search.trim()

  if (search) {
    params.set("search", search)
  }

  if (filters.boothId) {
    params.set("id_booth", filters.boothId)
  }

  if (filters.date) {
    params.set("date", filters.date)
  }

  if (filters.status) {
    params.set("queue_status", filters.status)
  }

  return params.toString()
}

export function useHistory() {
  const [filters, setFilters] =
    useState<HistoryFilters>(DEFAULT_FILTERS)

  const [debouncedSearch, setDebouncedSearch] =
    useState("")

  const [page, setPage] = useState(DEFAULT_PAGE)
  const [limit, setLimit] = useState(DEFAULT_LIMIT)

  const [retryKey, setRetryKey] = useState(0)

  const [result, setResult] = useState<{
    requestKey: string
    data: HistoryResponse | null
    error: string
  } | null>(null)

  // Wait until the user stops typing.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(filters.search.trim())
    }, SEARCH_DEBOUNCE_MS)

    return () => window.clearTimeout(timer)
  }, [filters.search])

  const isSearchPending =
    filters.search.trim() !== debouncedSearch

  const query = buildHistoryQuery(
    {
      ...filters,
      search: debouncedSearch,
    },
    page,
    limit,
  )

  const requestKey = `${query}:${retryKey}`

  // Fetch history whenever the query changes.
  useEffect(() => {
    if (isSearchPending) return

    const controller = new AbortController()

    async function fetchHistory() {
      try {
        const response = await fetch(
          `${HISTORY_ENDPOINT}?${query}`,
          {
            method: "GET",
            cache: "no-store",
            signal: controller.signal,
          },
        )

        if (response.status === 401) {
          throw new Error(
            "Sesi admin telah berakhir. Silakan login kembali.",
          )
        }

        if (!response.ok) {
          throw new Error(
            "Gagal memuat riwayat antrean.",
          )
        }

        const data: HistoryResponse =
          await response.json()

        if (controller.signal.aborted) return

        setResult({
          requestKey,
          data,
          error: "",
        })
      } catch (error) {
        if (controller.signal.aborted) return

        setResult({
          requestKey,
          data: null,
          error:
            error instanceof Error
              ? error.message
              : "Terjadi kesalahan. Coba lagi.",
        })
      }
    }

    void fetchHistory()

    return () => controller.abort()
  }, [query, requestKey, isSearchPending])

  const currentResult =
    !isSearchPending &&
    result?.requestKey === requestKey
      ? result
      : null

  const loadStatus: HistoryLoadStatus =
    currentResult === null
      ? "loading"
      : currentResult.error
        ? "error"
        : "ready"

  const entries: HistoryEntry[] =
    currentResult?.data?.data ?? []

  const pagination: HistoryPagination =
    currentResult?.data?.pagination ?? {
      page,
      limit,
      total_items: 0,
      total_pages: 0,
    }

  function updateFilters(nextFilters: HistoryFilters) {
    setFilters(nextFilters)
    setPage(DEFAULT_PAGE)
  }

  function resetFilters() {
    setFilters(DEFAULT_FILTERS)
    setDebouncedSearch("")
    setPage(DEFAULT_PAGE)
  }

  function changePage(nextPage: number) {
    if (
      loadStatus !== "ready" ||
      !Number.isInteger(nextPage) ||
      nextPage < 1 ||
      nextPage > pagination.total_pages
    ) {
      return
    }

    setPage(nextPage)
  }

  function changeLimit(nextLimit: number) {
    if (
      !Number.isInteger(nextLimit) ||
      nextLimit < 1 ||
      nextLimit > 100
    ) {
      return
    }

    setLimit(nextLimit)
    setPage(DEFAULT_PAGE)
  }

  function retry() {
    setRetryKey((previous) => previous + 1)
  }

  return {
    entries,
    filters,
    pagination,
    loadStatus,
    loadError: currentResult?.error ?? "",
    updateFilters,
    resetFilters,
    changePage,
    changeLimit,
    retry,
  }
}
