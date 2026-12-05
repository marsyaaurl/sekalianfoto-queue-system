import { CircleAlertIcon } from "lucide-react"

export interface FieldErrorProps {
  id: string
  message: string
}

export function FieldError({ id, message }: FieldErrorProps) {
  return (
    <p id={id} className="flex items-start gap-1 text-xs text-destructive">
      <CircleAlertIcon aria-hidden="true" className="mt-0.5 size-3.5 shrink-0" />
      {message}
    </p>
  )
}
