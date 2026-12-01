import { UserRoundXIcon } from "lucide-react"

import QueueStatusBadge from "@/components/cust/badge/QueueStatusBadge"
import { NO_SHOW_MESSAGES } from "@/lib/cust-messages"

export default function NoShowStatusCard() {
  return (
    <section
      role="status"
      className="overflow-hidden rounded-3xl border bg-card text-card-foreground shadow-sm"
    >
      <div className="flex flex-col items-center gap-4 px-6 pt-8 pb-6 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-secondary text-muted-foreground">
          <UserRoundXIcon aria-hidden className="size-8" />
        </span>
        <h1 className="text-2xl font-extrabold">{NO_SHOW_MESSAGES.title}</h1>
        <p className="leading-relaxed text-muted-foreground">
          {NO_SHOW_MESSAGES.description}
        </p>
      </div>
      <div className="relative h-6" aria-hidden>
        <span className="absolute top-0 left-0 size-6 -translate-x-1/2 rounded-full bg-background" />
        <span className="absolute top-0 right-0 size-6 translate-x-1/2 rounded-full bg-background" />
        <div className="absolute inset-x-6 top-1/2 border-t border-dashed" />
      </div>
      <div className="flex justify-center px-6 pt-3 pb-8">
        <QueueStatusBadge status="no_show" />
      </div>
    </section>
  )
}
