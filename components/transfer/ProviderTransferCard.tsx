"use client";

import { ArrowRight } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { SourceProvider, TargetProvider } from "@/types/capsule";

export interface ProviderTransferCardProps {
  source: SourceProvider;
  target: TargetProvider;
  onSourceChange: (value: SourceProvider) => void;
  onTargetChange: (value: TargetProvider) => void;
  disabled?: boolean;
  error?: string | null;
}

const SOURCE_LABELS: Record<SourceProvider, string> = {
  openai: "ChatGPT (OpenAI)",
  gemini: "Gemini",
  anthropic: "Claude (Anthropic)",
  deepseek: "DeepSeek",
  other: "Other",
};

const TARGET_LABELS: Record<TargetProvider, string> = {
  gemini: "Gemini",
  openai: "ChatGPT (OpenAI)",
};

export function ProviderTransferCard({
  source,
  target,
  onSourceChange,
  onTargetChange,
  disabled = false,
  error = null,
}: ProviderTransferCardProps) {
  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-[12px] border border-border bg-surface p-5">
      <div>
        <h2 className="text-base font-semibold text-foreground">
          Providers
        </h2>
        <p className="text-xs text-foreground-secondary">
          Dry-run handoff formatting only. Live API transfer requires the
          future backend milestone.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className="text-xs font-medium text-foreground">
            Source provider
          </span>
          <Select
            value={source}
            disabled={disabled}
            onValueChange={(val) => {
              if (
                val === "openai" ||
                val === "gemini" ||
                val === "anthropic" ||
                val === "deepseek" ||
                val === "other"
              ) {
                onSourceChange(val);
              }
            }}
          >
            <SelectTrigger aria-label="Source provider" className="h-10 w-full">
              <SelectValue>{SOURCE_LABELS[source]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="openai">ChatGPT (OpenAI)</SelectItem>
              <SelectItem value="gemini">Gemini</SelectItem>
              <SelectItem value="anthropic">Claude (Anthropic)</SelectItem>
              <SelectItem value="deepseek">DeepSeek</SelectItem>
              <SelectItem value="other">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div
          aria-hidden="true"
          className="flex shrink-0 items-center justify-center py-1 text-text-muted sm:pb-2.5"
        >
          <ArrowRight className="size-4 rotate-90 sm:rotate-0" />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className="text-xs font-medium text-foreground">
            Target provider
          </span>
          <Select
            value={target}
            disabled={disabled}
            onValueChange={(val) => {
              if (val === "gemini" || val === "openai") {
                onTargetChange(val);
              }
            }}
          >
            <SelectTrigger aria-label="Target provider" className="h-10 w-full">
              <SelectValue>{TARGET_LABELS[target]}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="gemini">Gemini</SelectItem>
              <SelectItem value="openai">ChatGPT (OpenAI)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {error ? (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
