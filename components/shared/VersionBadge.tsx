import { cn } from "cn";
import { Badge } from "@/components/ui/badge";

export interface VersionBadgeProps {
  version: number;
  readonly?: boolean;
  className?: string;
}

export function VersionBadge({
  version,
  readonly = false,
  className,
}: VersionBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "rounded-full border-primary/40 bg-primary/10 font-mono text-xs tabular-nums text-primary",
        className
      )}
    >
      v{version}
      {readonly ? " · read-only" : ""}
    </Badge>
  );
}
