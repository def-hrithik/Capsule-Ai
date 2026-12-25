"use client";

import * as m from "motion/react-m";
import { Loader2 } from "lucide-react";
import { ErrorState } from "@/components/shared/ErrorState";
import { MOTION_DURATION, MOTION_EASE } from "@/lib/motion";
import type { Job } from "@/types/capsule";

export interface ExtractionProgressProps {
  job: Job | null;
  error: string | null;
  onRetry: () => void;
}

export function ExtractionProgress({
  job,
  error,
  onRetry,
}: ExtractionProgressProps) {
  if (error || job?.status === "failed") {
    return (
      <ErrorState
        message={
          error ??
          job?.error?.message ??
          "Extraction job failed. Your imported conversation is preserved."
        }
        onRetry={onRetry}
      />
    );
  }

  if (!job) {
    return null;
  }

  const total = Math.max(1, job.progress.chunks_total);
  const done = job.progress.chunks_done;
  const percent = Math.round((done / total) * 100);

  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-w-0 flex-col gap-3 rounded-[12px] border border-border bg-surface p-5"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Loader2 className="size-4 animate-spin text-primary" />
          <span className="text-sm font-medium text-foreground">
            Extracting project memory (mock job)...
          </span>
        </div>
        <span className="font-mono text-xs tabular-nums text-foreground-secondary">
          {done} of {total} chunks
        </span>
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-secondary">
        <m.div
          className="h-full bg-primary"
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          transition={{ duration: MOTION_DURATION.base, ease: MOTION_EASE }}
        />
      </div>

      <p className="font-mono text-xs text-text-muted">
        Mock development mode: deterministic local extraction (no live LLM call).
      </p>
    </div>
  );
}
