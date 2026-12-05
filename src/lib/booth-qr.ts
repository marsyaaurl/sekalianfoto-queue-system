const PUBLIC_APP_URL = "https://sekalianfoto-queue-system.vercel.app"
const QR_CODE_ENDPOINT = "https://api.qrserver.com/v1/create-qr-code/"
const QR_CODE_SIZE = "300x300"

export function buildBoothRegistrationPath(boothId: string): string {
  return `/queue?idBooth=${encodeURIComponent(boothId)}`
}

export function buildBoothQrUrl(boothId: string): string {
  const targetUrl = `${PUBLIC_APP_URL}${buildBoothRegistrationPath(boothId)}`
  return `${QR_CODE_ENDPOINT}?size=${QR_CODE_SIZE}&data=${encodeURIComponent(targetUrl)}`
}
