import {
  CheckCheckIcon,
  CircleCheckIcon,
  CircleXIcon,
  HourglassIcon,
  TimerResetIcon,
  UserRoundXIcon,
  type LucideIcon,
} from "lucide-react";

export type QueueStatus =
  | "waiting"
  | "in_turn"
  | "done"
  | "extended"
  | "canceled"
  | "no_show";

interface StatusStyle {
  label: string;
  icon: LucideIcon;
  className: string;
}

// Shared with other screens (for example the admin history page) so wording stays identical.
export const QUEUE_STATUS_LABELS: Record<QueueStatus, string> = {
  waiting: "Menunggu",
  in_turn: "Giliranmu",
  extended: "Diperpanjang",
  done: "Selesai",
  canceled: "Dibatalkan",
  no_show: "Tidak hadir",
};

// Every status pairs its colour with an icon so it never relies on colour alone.
const STATUS_STYLES: Record<QueueStatus, StatusStyle> = {
  waiting: {
    label: QUEUE_STATUS_LABELS.waiting,
    icon: HourglassIcon,
    className: "bg-secondary text-foreground",
  },
  in_turn: {
    label: QUEUE_STATUS_LABELS.in_turn,
    icon: CircleCheckIcon,
    className: "bg-success-light text-success-dark",
  },
  extended: {
    label: QUEUE_STATUS_LABELS.extended,
    icon: TimerResetIcon,
    className: "bg-warning-light text-warning-darker border border-warning-dark",
  },
  done: {
    label: QUEUE_STATUS_LABELS.done,
    icon: CheckCheckIcon,
    className: "bg-success-light text-success-dark",
  },
  canceled: {
    label: QUEUE_STATUS_LABELS.canceled,
    icon: CircleXIcon,
    className: "bg-error-light text-error-dark",
  },
  // Neutral taupe, so a missed turn does not look like a cancellation.
  no_show: {
    label: QUEUE_STATUS_LABELS.no_show,
    icon: UserRoundXIcon,
    className: "bg-muted-foreground text-background",
  },
};

interface QueueStatusBadgeProps {
  status: QueueStatus;
}

export default function QueueStatusBadge({ status }: QueueStatusBadgeProps) {
  const { label, icon: Icon, className } = STATUS_STYLES[status];

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-5 py-2 font-semibold ${className}`}
    >
      <Icon aria-hidden className="size-5" />
      {label}
    </span>
  );
}
