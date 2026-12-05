import type { LocationIssue, LocationIssueType } from "@/lib/resolve-registration-issue"

export const LOCATION_BANNER_MESSAGES = {
  loading: { title: "Mengambil lokasi..." },
  ready: { title: "Lokasi siap", description: "Tinggal isi data, lalu daftar." },
  failed: { title: "Lokasi belum siap" },
} as const

export const REGISTRATION_MESSAGES = {
  submitLocating: "Mengambil lokasi...",
  privacyNote:
    "Lokasi hanya dipakai untuk memastikan kamu berada di sekitar photobox dan tidak disimpan.",
} as const

interface LocationIssueContent {
  title: string
  getDescription: (issue: LocationIssue) => string
  steps?: readonly string[]
  // Issues without a retry label can only be acknowledged.
  retryLabel?: string
  closeLabel: string
}

const RETRY_LABEL = "Coba lagi"
const CLOSE_LABEL = "Tutup"

function describeOutOfRange(issue: LocationIssue): string {
  if (issue.type !== "OUT_OF_RANGE") return ""

  return `Kamu berada sekitar ${issue.distanceMeters} m dari photobox. Batas pendaftaran ${issue.radiusMeters} m. Dekati photobox lalu coba lagi.`
}

export const LOCATION_ISSUE_CONTENT: Record<LocationIssueType, LocationIssueContent> = {
  OUT_OF_RANGE: {
    title: "Terlalu jauh dari photobox",
    getDescription: describeOutOfRange,
    retryLabel: "Cek lokasi lagi",
    closeLabel: CLOSE_LABEL,
  },
  PERMISSION_DENIED: {
    title: "Izin lokasi ditolak",
    getDescription: () =>
      "Kami butuh lokasimu hanya untuk memastikan kamu berada di sekitar photobox. Lokasi tidak disimpan.",
    steps: [
      "Ketuk ikon gembok atau pengaturan di sebelah alamat situs.",
      "Ubah izin Lokasi menjadi Izinkan.",
      "Kembali ke halaman ini, lalu ketuk Coba lagi.",
    ],
    retryLabel: RETRY_LABEL,
    closeLabel: CLOSE_LABEL,
  },
  UNSUPPORTED: {
    title: "Browser tidak mendukung lokasi",
    getDescription: () =>
      "Buka halaman ini di Chrome atau Safari versi terbaru untuk mendaftar antrean.",
    closeLabel: "Mengerti",
  },
  TIMEOUT: {
    title: "Pengambilan lokasi terlalu lama",
    getDescription: () => "Pastikan GPS atau koneksi internet aktif, lalu coba lagi.",
    retryLabel: RETRY_LABEL,
    closeLabel: CLOSE_LABEL,
  },
  POSITION_UNAVAILABLE: {
    title: "Lokasi tidak tersedia",
    getDescription: () =>
      "Coba pindah ke area terbuka atau dekat jendela, lalu coba lagi.",
    retryLabel: RETRY_LABEL,
    closeLabel: CLOSE_LABEL,
  },
}

export const LOCATION_STEPS_HEADING = "Cara mengaktifkan izin lokasi"

export const NO_SHOW_MESSAGES = {
  title: "Kamu ditandai tidak hadir",
  description:
    "Giliranmu sudah dipanggil, tapi kamu belum sampai ke booth. Supaya antrean tetap jalan, nomormu kami lewati.",
  reRegisterTitle: "Mau foto lagi?",
  reRegisterDescription: "Scan QR di booth untuk daftar ulang dan dapat nomor baru.",
} as const
