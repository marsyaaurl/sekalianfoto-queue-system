import {
  LATITUDE_MAX,
  LATITUDE_MIN,
  LONGITUDE_MAX,
  LONGITUDE_MIN,
} from "@/lib/coordinate-limits"
import {
  MAX_GEOFENCE_RADIUS_METERS,
  MIN_GEOFENCE_RADIUS_METERS,
} from "@/lib/geofence"
import type { GeolocationErrorCode } from "@/lib/getCurrentPosition"

export const BOOTH_FORM_MESSAGES = {
  createTitle: "Tambah Booth",
  editTitle: "Edit Booth",
  subtitle: "Atur nama, lokasi, dan radius area pendaftaran.",
  nameLabel: "Nama booth",
  namePlaceholder: "Contoh: Booth A",
  branchLabel: "Cabang",
  locationLabel: "Lokasi booth",
  useCurrentLocation: "Gunakan lokasi saya saat ini",
  locating: "Mengambil lokasi...",
  locationSuccess: "Lokasi berhasil diambil dan diisi ke kolom di bawah.",
  latitudeLabel: "Latitude",
  longitudeLabel: "Longitude",
  coordinatesHelp:
    "Kosongkan latitude dan longitude untuk menonaktifkan pembatasan lokasi.",
  radiusLabel: "Radius (meter)",
  radiusUnit: "m",
  radiusHelp: "Jarak maksimum customer dari booth untuk bisa mendaftar antrian.",
  cancel: "Batal",
  submitCreate: "Simpan",
  submitEdit: "Simpan perubahan",
} as const

export const LOCATION_ERROR_MESSAGES: Record<GeolocationErrorCode, string> = {
  PERMISSION_DENIED:
    "Izin lokasi ditolak. Izinkan akses lokasi untuk situs ini di pengaturan browser, lalu coba lagi. Atau isi koordinat secara manual.",
  TIMEOUT:
    "Pengambilan lokasi terlalu lama. Periksa koneksi atau GPS perangkat, lalu coba lagi.",
  POSITION_UNAVAILABLE:
    "Lokasi tidak tersedia di perangkat ini. Isi latitude dan longitude secara manual.",
  UNSUPPORTED:
    "Browser ini tidak mendukung pengambilan lokasi. Isi latitude dan longitude secara manual.",
}

export const BOOTH_VALIDATION_MESSAGES = {
  nameRequired: "Nama booth wajib diisi.",
  latitudeNotNumber: "Latitude harus berupa angka.",
  longitudeNotNumber: "Longitude harus berupa angka.",
  latitudeOutOfRange: `Latitude harus di antara ${LATITUDE_MIN} dan ${LATITUDE_MAX}.`,
  longitudeOutOfRange: `Longitude harus di antara ${LONGITUDE_MIN} dan ${LONGITUDE_MAX}.`,
  coordinatesTogether: "Latitude dan longitude harus diisi bersamaan.",
  radiusRequired: "Radius wajib diisi.",
  radiusNotInteger: "Radius harus berupa bilangan bulat.",
  radiusOutOfRange: `Radius harus antara ${MIN_GEOFENCE_RADIUS_METERS} dan ${MAX_GEOFENCE_RADIUS_METERS} meter.`,
} as const

export const BOOTH_TABLE_MESSAGES = {
  radiusHeader: "Radius",
  locationNotSet: "Lokasi belum diatur",
  radiusPlaceholder: "-",
  radiusUnit: "m",
} as const

export const NO_SHOW_MESSAGES = {
  rowButton: "No Show",
  statusLabel: "No Show",
  cancel: "Batal",
  confirm: "Tandai No Show",
  dialogDescription:
    "Pelanggan dianggap tidak datang dan giliran berikutnya langsung dipanggil. Aksi ini tidak bisa dibatalkan.",
  dialogTitle: (customerName: string) =>
    `Tandai ${customerName} sebagai No Show?`,
  success: (queueNumber: string) => `Antrean ${queueNumber} ditandai No Show.`,
} as const
