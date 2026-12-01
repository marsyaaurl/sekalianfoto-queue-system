import {
  LoaderCircleIcon,
  MapPinCheckIcon,
  MapPinOffIcon,
  type LucideIcon,
} from "lucide-react"

import { LOCATION_BANNER_MESSAGES } from "@/lib/cust-messages"
import type { RegistrationLocationStatus } from "@/hooks/useRegistrationLocation"

export interface LocationBannerProps {
  status: RegistrationLocationStatus
}

interface BannerStyle {
  icon: LucideIcon
  className: string
  iconClassName?: string
}

const BANNER_STYLES: Record<RegistrationLocationStatus, BannerStyle> = {
  loading: {
    icon: LoaderCircleIcon,
    className: "bg-muted text-foreground",
    iconClassName: "animate-spin",
  },
  ready: { icon: MapPinCheckIcon, className: "bg-success-light text-success-dark" },
  failed: { icon: MapPinOffIcon, className: "bg-muted text-foreground" },
}

export default function LocationBanner({ status }: LocationBannerProps) {
  const { icon: Icon, className, iconClassName } = BANNER_STYLES[status]
  const message = LOCATION_BANNER_MESSAGES[status]

  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center gap-3 rounded-2xl p-4 ${className}`}
    >
      <Icon aria-hidden className={`size-5 shrink-0 ${iconClassName ?? ""}`} />
      <div>
        <p className="font-bold">{message.title}</p>
        {"description" in message && <p className="text-sm">{message.description}</p>}
      </div>
    </div>
  )
}
