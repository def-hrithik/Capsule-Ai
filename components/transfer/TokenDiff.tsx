import { cn } from "cn";

export interface TokenDiffProps {
  originalTokens: number;
  handoffTokens: number;
  tokensSaved: number;
  compressionRatio: number;
  selectedCount: number;
  totalCount: number;
  isStale?: boolean;
}

export function TokenDiff({
  originalTokens,
  handoffTokens,
  tokensSaved,
  compressionRatio,
  selectedCount,
  totalCount,
  isStale = false,
}: TokenDiffProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-[12px] border bg-surface p-4 transition-colors duration-150",
        isStale ? "border-warning/50" : "border-border"
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-medium uppercase tracking-wider text-text-muted">
          Client-side token estimate
        </span>
        <span className="font-mono text-xs tabular-nums text-foreground-secondary">
          {selectedCount} of {totalCount} memories selected
        </span>
      </div>

      <div className="grid grid-cols-3 divide-x divide-border rounded-[10px] border border-border bg-background text-center">
        <div className="p-2.5">
          <p className="font-mono text-sm font-semibold tabular-nums text-foreground">
            {originalTokens.toLocaleString()}
          </p>
          <p className="text-xs text-text-muted">Original est.</p>
        </div>
        <div className="p-2.5">
          <p className="font-mono text-sm font-semibold tabular-nums text-primary">
            {handoffTokens.toLocaleString()}
          </p>
          <p className="text-xs text-text-muted">Handoff est.</p>
        </div>
        <div className="p-2.5">
          <p className="font-mono text-sm font-semibold tabular-nums text-success">
            {tokensSaved.toLocaleString()}
            {compressionRatio > 1 ? ` (${compressionRatio}x)` : ""}
          </p>
          <p className="text-xs text-text-muted">Est. saved</p>
        </div>
      </div>
    </div>
  );
}
