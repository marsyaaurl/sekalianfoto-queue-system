"use client"

import { MapPinXIcon, RefreshCwIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  LOCATION_ISSUE_CONTENT,
  LOCATION_STEPS_HEADING,
} from "@/lib/cust-messages"
import type { LocationIssue } from "@/lib/resolve-registration-issue"

export interface LocationIssueDialogProps {
  issue: LocationIssue | null
  onRetry: () => void
  onClose: () => void
}

const ACTION_BUTTON_CLASS = "h-12 w-full text-base font-bold"

interface PermissionStepsProps {
  steps: readonly string[]
}

function PermissionSteps({ steps }: PermissionStepsProps) {
  return (
    <div className="rounded-xl bg-muted p-4 text-sm">
      <p className="font-bold">{LOCATION_STEPS_HEADING}</p>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-muted-foreground">
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </div>
  )
}

export default function LocationIssueDialog({
  issue,
  onRetry,
  onClose,
}: LocationIssueDialogProps) {
  const content = issue ? LOCATION_ISSUE_CONTENT[issue.type] : null

  return (
    <Dialog open={issue !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent showCloseButton={false}>
        {issue && content && (
          <>
            <DialogHeader>
              <span className="flex size-12 items-center justify-center rounded-full bg-error-light text-error-dark">
                <MapPinXIcon aria-hidden className="size-6" />
              </span>
              <DialogTitle className="text-2xl">{content.title}</DialogTitle>
              <DialogDescription className="text-base">
                {content.getDescription(issue)}
              </DialogDescription>
            </DialogHeader>
            {content.steps && <PermissionSteps steps={content.steps} />}
            <DialogFooter className="sm:flex-col">
              {content.retryLabel && (
                <Button className={ACTION_BUTTON_CLASS} onClick={onRetry}>
                  <RefreshCwIcon aria-hidden />
                  {content.retryLabel}
                </Button>
              )}
              <Button
                variant={content.retryLabel ? "outline" : "default"}
                className={ACTION_BUTTON_CLASS}
                onClick={onClose}
              >
                {content.closeLabel}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}
