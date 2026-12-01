import { QrCodeIcon } from "lucide-react"

import { NO_SHOW_MESSAGES } from "@/lib/cust-messages"

export default function ReRegisterHint() {
  return (
    <aside className="mt-auto flex items-center gap-4 rounded-3xl bg-accent/10 p-4">
      <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-card text-accent">
        <QrCodeIcon aria-hidden className="size-7" />
      </span>
      <div>
        <p className="font-bold">{NO_SHOW_MESSAGES.reRegisterTitle}</p>
        <p className="text-sm text-muted-foreground">
          {NO_SHOW_MESSAGES.reRegisterDescription}
        </p>
      </div>
    </aside>
  )
}
