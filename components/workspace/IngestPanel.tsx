"use client";

import * as React from "react";
import { FileUp, Sparkles } from "lucide-react";
import { ConversationPreview } from "@/components/workspace/ConversationPreview";
import { ExtractionProgress } from "@/components/workspace/ExtractionProgress";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { SAMPLE_PASTE_TRANSCRIPT } from "@/data/transcript";
import {
  MAX_INGEST_BYTES,
  parseAndRedactTranscript,
  type ParsedPreview,
} from "@/lib/parser";
import { estimateTokens } from "@/lib/tokens";
import type {
  Conversation,
  IngestRequest,
  Job,
  SourceFormat,
  SourceProvider,
} from "@/types/capsule";

export interface IngestPanelProps {
  activeConversation: Conversation | null;
  stage: string;
  job: Job | null;
  extractionError: string | null;
  onIngest: (input: IngestRequest) => Promise<void>;
  onStartExtraction: (conversationId: string) => void;
}

const PROVIDER_LABELS: Record<SourceProvider, string> = {
  openai: "ChatGPT (OpenAI)",
  gemini: "Gemini",
  anthropic: "Claude (Anthropic)",
  deepseek: "DeepSeek",
  other: "Other",
};

export function IngestPanel({
  activeConversation,
  stage,
  job,
  extractionError,
  onIngest,
  onStartExtraction,
}: IngestPanelProps) {
  const [inputMethod, setInputMethod] = React.useState<"paste" | "upload">(
    "paste"
  );
  const [title, setTitle] = React.useState("");
  const [provider, setProvider] = React.useState<SourceProvider>("openai");
  const [pasteFormat, setPasteFormat] = React.useState<SourceFormat>("paste");
  const [uploadFormat, setUploadFormat] = React.useState<
    "chatgpt_export" | "messages"
  >("chatgpt_export");
  const [pasteText, setPasteText] = React.useState("");
  const [uploadText, setUploadText] = React.useState("");
  const [uploadFileName, setUploadFileName] = React.useState<string | null>(
    null
  );
  const [parseError, setParseError] = React.useState<string | null>(null);
  const [preview, setPreview] = React.useState<
    (ParsedPreview & { inferredTitle?: string }) | null
  >(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const rawActiveText = inputMethod === "paste" ? pasteText : uploadText;
  const activeFormat: SourceFormat =
    inputMethod === "paste" ? pasteFormat : uploadFormat;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setParseError(null);
    setPreview(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".json")) {
      setParseError("Only .json export files are supported.");
      return;
    }
    if (file.size > MAX_INGEST_BYTES) {
      setParseError("File exceeds the 10 MB maximum size limit.");
      return;
    }

    try {
      const text = await file.text();
      setUploadFileName(file.name);
      setUploadText(text);
    } catch {
      setParseError("Could not read the selected file.");
    }
  };

  const handlePreview = () => {
    setParseError(null);
    try {
      const parsed = parseAndRedactTranscript(rawActiveText, activeFormat);
      if (!title.trim() && parsed.inferredTitle) {
        setTitle(parsed.inferredTitle);
      }
      setPreview(parsed);
    } catch (err) {
      setParseError(
        err instanceof Error ? err.message : "Could not parse conversation."
      );
    }
  };

  const handleConfirmImport = async () => {
    if (!preview) return;
    setIsSubmitting(true);
    setParseError(null);
    try {
      await onIngest({
        source_format: preview.detectedFormat,
        source_provider: provider,
        title: title.trim() || preview.inferredTitle || undefined,
        content: preview.messages,
      });
      setPreview(null);
      setPasteText("");
      setUploadText("");
      setUploadFileName(null);
      setTitle("");
    } catch (err) {
      setParseError(
        err instanceof Error ? err.message : "Failed to import conversation."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLoadSample = () => {
    setParseError(null);
    setPreview(null);
    setInputMethod("paste");
    setPasteFormat("paste");
    setTitle("Billing Service & Stripe Planning");
    setPasteText(SAMPLE_PASTE_TRANSCRIPT);
  };

  if (stage === "extracting" || extractionError || job?.status === "failed") {
    return (
      <div className="flex min-w-0 flex-col gap-4">
        <ExtractionProgress
          job={job}
          error={extractionError}
          onRetry={() => {
            if (activeConversation) {
              onStartExtraction(activeConversation.id);
            }
          }}
        />
      </div>
    );
  }

  return (
    <div className="flex min-w-0 flex-col gap-5">
      {activeConversation && stage === "ingested" ? (
        <div className="flex flex-col justify-between gap-4 rounded-[12px] border border-primary/40 bg-surface p-5 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <p className="font-mono text-xs text-primary">
              Conversation imported
            </p>
            <h3 className="mt-0.5 truncate text-base font-semibold text-foreground">
              {activeConversation.title}
            </h3>
            <p className="mt-0.5 font-mono text-xs text-foreground-secondary">
              {activeConversation.message_count} messages ·{" "}
              {activeConversation.redaction_count} secrets redacted ·{" "}
              {new Date(activeConversation.created_at).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
          <Button
            type="button"
            onClick={() => onStartExtraction(activeConversation.id)}
            className="min-h-11 shrink-0 gap-2 rounded-[10px] bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary-hover sm:min-h-10"
          >
            <Sparkles className="size-4" />
            <span>Extract context</span>
          </Button>
        </div>
      ) : null}

      {preview ? (
        <ConversationPreview
          title={title.trim() || preview.inferredTitle || "Untitled conversation"}
          provider={provider}
          preview={preview}
          isSubmitting={isSubmitting}
          onCancel={() => setPreview(null)}
          onConfirm={handleConfirmImport}
        />
      ) : (
        <div className="flex min-w-0 flex-col gap-4 rounded-[12px] border border-border bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Add conversation
              </h2>
              <p className="text-xs text-foreground-secondary">
                Secrets are redacted in your browser before mock storage.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleLoadSample}
              className="min-h-11 rounded-[10px] text-xs sm:min-h-8"
            >
              Load sample transcript
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="ingest-title"
                className="text-xs font-medium text-foreground"
              >
                Conversation title
              </label>
              <Input
                id="ingest-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Optional (defaults from first message)"
                maxLength={200}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-foreground">
                Source provider
              </span>
              <Select
                value={provider}
                onValueChange={(val) => {
                  if (
                    val === "openai" ||
                    val === "gemini" ||
                    val === "anthropic" ||
                    val === "deepseek" ||
                    val === "other"
                  ) {
                    setProvider(val);
                  }
                }}
              >
                <SelectTrigger aria-label="Source provider" className="h-9 w-full">
                  <SelectValue>{PROVIDER_LABELS[provider]}</SelectValue>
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
          </div>

          <Tabs
            value={inputMethod}
            onValueChange={(val) => {
              if (val === "paste" || val === "upload") {
                setInputMethod(val);
                setParseError(null);
              }
            }}
          >
            <TabsList className="grid h-10 w-full grid-cols-2 rounded-[10px] border border-border bg-surface-secondary p-1">
              <TabsTrigger value="paste" className="rounded-[7px] text-xs font-medium">
                Paste conversation
              </TabsTrigger>
              <TabsTrigger value="upload" className="rounded-[7px] text-xs font-medium">
                Upload .json export
              </TabsTrigger>
            </TabsList>

            <TabsContent value="paste" className="mt-3 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="paste-textarea"
                  className="text-xs font-medium text-foreground"
                >
                  Transcript text
                </label>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-text-muted">
                    Format:
                  </span>
                  <Select
                    value={pasteFormat}
                    onValueChange={(val) => {
                      if (val === "paste" || val === "messages") {
                        setPasteFormat(val);
                      }
                    }}
                  >
                    <SelectTrigger aria-label="Paste format" size="sm" className="w-36">
                      <SelectValue>
                        {pasteFormat === "paste"
                          ? "Plain transcript"
                          : "Messages JSON"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="paste">Plain transcript</SelectItem>
                      <SelectItem value="messages">Messages JSON</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Textarea
                id="paste-textarea"
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                placeholder="You: Let's use PostgreSQL...&#10;ChatGPT: Agreed..."
                rows={10}
                className="font-mono text-xs leading-relaxed"
              />

              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-text-muted">
                <span>
                  {pasteText.length.toLocaleString()} chars · ~
                  {estimateTokens(pasteText).toLocaleString()} est. tokens
                </span>
                <span>Supports You:/User:/ChatGPT:/Claude:/Gemini: markers</span>
              </div>
            </TabsContent>

            <TabsContent value="upload" className="mt-3 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-foreground">
                  Export format
                </span>
                <Select
                  value={uploadFormat}
                  onValueChange={(val) => {
                    if (val === "chatgpt_export" || val === "messages") {
                      setUploadFormat(val);
                    }
                  }}
                >
                  <SelectTrigger aria-label="Export format" size="sm" className="w-48">
                    <SelectValue>
                      {uploadFormat === "chatgpt_export"
                        ? "ChatGPT conversation JSON"
                        : "Structured messages JSON"}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="chatgpt_export">
                      ChatGPT conversation JSON
                    </SelectItem>
                    <SelectItem value="messages">
                      Structured messages JSON
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <label
                htmlFor="json-upload-input"
                className="flex min-h-36 cursor-pointer flex-col items-center justify-center gap-2 rounded-[10px] border border-dashed border-border-strong bg-background p-6 text-center transition-colors hover:border-primary"
              >
                <FileUp className="size-5 text-text-muted" />
                <span className="text-sm font-medium text-foreground">
                  {uploadFileName ?? "Select a .json export file (max 10 MB)"}
                </span>
                <span className="text-xs text-foreground-secondary">
                  Validates JSON structure and redacts secrets before import.
                </span>
                <input
                  id="json-upload-input"
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            </TabsContent>
          </Tabs>

          {parseError ? (
            <p role="alert" className="text-sm text-error">
              {parseError}
            </p>
          ) : null}

          <div className="flex justify-end">
            <Button
              type="button"
              disabled={!rawActiveText.trim()}
              onClick={handlePreview}
              className="min-h-11 w-full rounded-[10px] bg-primary px-5 text-sm font-medium text-primary-foreground hover:bg-primary-hover sm:min-h-9 sm:w-auto"
            >
              Add conversation
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
