import Image from "next/image"
import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  buildBoothQrUrl,
  buildBoothRegistrationPath,
} from "@/lib/booth-qr"

const QR_IMAGE_SIZE = 200

export interface BoothQrCardProps {
  booth: {
    id: string
    name: string
    branch: string
  }
}

export function BoothQrCard({ booth }: BoothQrCardProps) {
  return (
    <article className="flex h-full flex-col rounded-2xl border bg-card p-5 shadow-sm">
      <div className="flex justify-center rounded-xl bg-background p-4">
        <Image
          src={buildBoothQrUrl(booth.id)}
          alt={`QR code untuk ${booth.name}`}
          width={QR_IMAGE_SIZE}
          height={QR_IMAGE_SIZE}
          unoptimized
        />
      </div>

      <div className="mt-5">
        <h3 className="text-lg font-bold">{booth.name}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{booth.branch}</p>
      </div>

      <Link
        href={buildBoothRegistrationPath(booth.id)}
        className={cn(buttonVariants(), "mt-5 h-11 w-full rounded-lg")}
      >
        Daftar antrean
        <ArrowRightIcon aria-hidden="true" />
      </Link>
    </article>
  )
}
