"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

export interface CopyButtonProps {
  value: string;
  label?: string;
  copiedToast?: string;
  disabled?: boolean;
  className?: string;
}

export function CopyButton({
  value,
  label = "Copy",
  copiedToast = "Copied to clipboard",
  disabled = false,
  className,
}: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      toast.success(copiedToast);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy to clipboard");
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      disabled={disabled}
      onClick={handleCopy}
      className={cn(
        "min-h-11 gap-1.5 rounded-[10px] border-border-strong bg-surface px-3 text-sm sm:min-h-9",
        className
      )}
    >
      {copied ? (
        <Check className="size-3.5 text-success" />
      ) : (
        <Copy className="size-3.5" />
      )}
      <span>{copied ? "Copied" : label}</span>
    </Button>
  );
}
