import { AlertCircle } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

export interface ErrorStateProps {
  message: string;
  requestId?: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorState({
  message,
  requestId,
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex min-w-0 flex-col gap-3 rounded-[12px] border border-error/40 bg-error/5 p-4 text-sm",
        className
      )}
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="mt-0.5 size-4 shrink-0 text-error" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="font-medium text-foreground">{message}</p>
          {requestId ? (
            <p className="font-mono text-xs text-text-muted">
              request_id: {requestId}
            </p>
          ) : null}
        </div>
      </div>
      {onRetry ? (
        <div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRetry}
            className="min-h-11 rounded-[10px] border-border-strong bg-surface px-4 sm:min-h-9"
          >
            Try again
          </Button>
        </div>
      ) : null}
    </div>
  );
}
