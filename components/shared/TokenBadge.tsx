import { cn } from "cn";

export interface TokenBadgeProps {
  tokens: number;
  estimated?: boolean;
  className?: string;
}

export function TokenBadge({
  tokens,
  estimated = true,
  className,
}: TokenBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border border-border bg-surface-secondary px-2.5 py-0.5 font-mono text-xs tabular-nums text-foreground-secondary",
        className
      )}
    >
      {tokens.toLocaleString()} {estimated ? "est. tokens" : "tokens"}
    </span>
  );
}
