"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { cn } from "cn";
import { AppHeader } from "@/components/shared/AppHeader";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { VersionBadge } from "@/components/shared/VersionBadge";
import { HandoffPreview } from "@/components/transfer/HandoffPreview";
import { MemoryScopeList } from "@/components/transfer/MemoryScopeList";
import { ProviderTransferCard } from "@/components/transfer/ProviderTransferCard";
import { TokenDiff } from "@/components/transfer/TokenDiff";
import { buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { capsuleApi } from "@/services/capsuleApi";
import type {
  Capsule,
  CapsuleVersion,
  ProjectWithCounts,
  SourceProvider,
  TargetProvider,
  TransferResponse,
} from "@/types/capsule";

export function TransferView() {
  const searchParams = useSearchParams();
  const capsuleId = searchParams.get("capsule");
  const versionParam = searchParams.get("v");
  const requestedVersion = versionParam ? Number(versionParam) : undefined;

  const [isLoading, setIsLoading] = React.useState(Boolean(capsuleId));
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = React.useState(0);
  const [capsule, setCapsule] = React.useState<Capsule | null>(null);
  const [capsuleVersion, setCapsuleVersion] =
    React.useState<CapsuleVersion | null>(null);
  const [project, setProject] = React.useState<ProjectWithCounts | null>(null);

  const [sourceProvider, setSourceProvider] =
    React.useState<SourceProvider>("openai");
  const [targetProvider, setTargetProvider] =
    React.useState<TargetProvider>("gemini");
  const [workflowIntent, setWorkflowIntent] = React.useState("");
  const [selectedIds, setSelectedIds] = React.useState<Set<string>>(new Set());

  const [transferResult, setTransferResult] =
    React.useState<TransferResponse | null>(null);
  const [completedSignature, setCompletedSignature] = React.useState<
    string | null
  >(null);
  const [transferError, setTransferError] = React.useState<string | null>(null);
  const [retryNonce, setRetryNonce] = React.useState(0);
  const [mobileTab, setMobileTab] = React.useState<"config" | "preview">(
    "config"
  );

  React.useEffect(() => {
    let cancelled = false;
    async function fetchCapsuleData() {
      if (!capsuleId) {
        setIsLoading(false);
        setCapsule(null);
        setCapsuleVersion(null);
        return;
      }

      try {
        const validVersion =
          requestedVersion !== undefined &&
          Number.isInteger(requestedVersion) &&
          requestedVersion > 0
            ? requestedVersion
            : undefined;
        const res = await capsuleApi.getCapsule(capsuleId, validVersion);
        const proj = await capsuleApi.getProject(res.capsule.project_id);
        if (cancelled) return;

        const activeIds = res.version.payload_json.memory
          .filter((m) => m.status === "active")
          .map((m) => m.id);

        setCapsule(res.capsule);
        setCapsuleVersion(res.version);
        setProject(proj);
        setWorkflowIntent(
          res.version.workflow_intent || res.version.payload_json.workflow_intent
        );
        setSelectedIds(new Set(activeIds));
        setLoadError(null);
      } catch (err) {
        if (cancelled) return;
        setLoadError(
          err instanceof Error ? err.message : "Could not load Capsule version."
        );
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void fetchCapsuleData();
    return () => {
      cancelled = true;
    };
  }, [capsuleId, requestedVersion, reloadNonce]);

  const currentSignature = React.useMemo(() => {
    if (!capsule || !capsuleVersion) return "";
    const sortedIds = [...selectedIds].sort().join(",");
    return `${capsule.id}:${capsuleVersion.version}:${sourceProvider}:${targetProvider}:${workflowIntent}:${sortedIds}`;
  }, [
    capsule,
    capsuleVersion,
    sourceProvider,
    targetProvider,
    workflowIntent,
    selectedIds,
  ]);

  const isStale = Boolean(
    capsule && capsuleVersion && currentSignature !== completedSignature
  );

  // 300ms debounced dry-run handoff regeneration
  React.useEffect(() => {
    if (!capsule || !capsuleVersion) return;
    let cancelled = false;
    const capId = capsule.id;
    const verNum = capsuleVersion.version;
    const intent = workflowIntent.trim() || "Continue project work";
    const memoryIds = [...selectedIds];
    const sig = currentSignature;

    const timer = window.setTimeout(() => {
      async function generate() {
        try {
          const idemKey =
            typeof crypto !== "undefined" && "randomUUID" in crypto
              ? crypto.randomUUID()
              : `xfer-${Date.now()}`;
          const res = await capsuleApi.transfer(
            capId,
            {
              version: verNum,
              source_provider: sourceProvider,
              target_provider: targetProvider,
              workflow_intent: intent,
              memory_ids: memoryIds,
              dry_run: true,
            },
            idemKey
          );
          if (cancelled) return;
          setTransferResult(res);
          setTransferError(null);
          setCompletedSignature(sig);
        } catch (err) {
          if (cancelled) return;
          setTransferError(
            err instanceof Error
              ? err.message
              : "Could not generate handoff preview."
          );
          setCompletedSignature(sig);
        }
      }
      void generate();
    }, 300);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    capsule,
    capsuleVersion,
    sourceProvider,
    targetProvider,
    workflowIntent,
    selectedIds,
    currentSignature,
    retryNonce,
  ]);

  const activeMemoryList = React.useMemo(
    () =>
      capsuleVersion?.payload_json.memory.filter(
        (m) => m.status === "active"
      ) ?? [],
    [capsuleVersion]
  );

  const handleToggleMemory = (id: string, included: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (included) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const handleIncludeAll = () => {
    setSelectedIds(new Set(activeMemoryList.map((m) => m.id)));
  };

  const handleIncludeNone = () => {
    setSelectedIds(new Set());
  };

  const configColumn = capsuleVersion ? (
    <div className="flex min-w-0 flex-col gap-5">
      <ProviderTransferCard
        source={sourceProvider}
        target={targetProvider}
        onSourceChange={setSourceProvider}
        onTargetChange={setTargetProvider}
      />

      <div className="flex min-w-0 flex-col gap-2 rounded-[12px] border border-border bg-surface p-5">
        <label
          htmlFor="transfer-intent"
          className="text-sm font-semibold text-foreground"
        >
          What do you want to work on next?
        </label>
        <Textarea
          id="transfer-intent"
          value={workflowIntent}
          onChange={(e) => setWorkflowIntent(e.target.value)}
          placeholder="Describe your next task for the target model..."
          rows={3}
        />
      </div>

      <MemoryScopeList
        memories={capsuleVersion.payload_json.memory}
        selectedIds={selectedIds}
        onToggle={handleToggleMemory}
        onIncludeAll={handleIncludeAll}
        onIncludeNone={handleIncludeNone}
      />
    </div>
  ) : null;

  const previewColumn = capsuleVersion ? (
    <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-20">
      <TokenDiff
        originalTokens={
          transferResult?.original_token_count ??
          capsuleVersion.original_token_count
        }
        handoffTokens={transferResult?.token_count ?? capsuleVersion.token_count}
        tokensSaved={transferResult?.tokens_saved ?? 0}
        compressionRatio={transferResult?.compression_ratio ?? 1}
        selectedCount={selectedIds.size}
        totalCount={activeMemoryList.length}
        isStale={isStale}
      />

      <HandoffPreview
        handoffPrompt={transferResult?.handoff_prompt ?? ""}
        capsuleVersion={capsuleVersion}
        isStale={isStale}
        error={transferError}
        onRetry={() => {
          setCompletedSignature(null);
          setRetryNonce((n) => n + 1);
        }}
      />
    </div>
  ) : null;

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      <AppHeader />

      <main
        id="main-content"
        className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:py-8"
      >
        {isLoading ? (
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="h-96 animate-pulse rounded-[12px] bg-surface-secondary lg:col-span-6" />
            <div className="h-96 animate-pulse rounded-[12px] bg-surface-secondary lg:col-span-6" />
          </div>
        ) : loadError ? (
          <div className="mx-auto max-w-lg py-10">
            <ErrorState
              message={loadError}
              onRetry={() => {
                setIsLoading(true);
                setReloadNonce((n) => n + 1);
              }}
            />
          </div>
        ) : !capsule || !capsuleVersion ? (
          <div className="mx-auto max-w-lg py-16">
            <EmptyState
              title="No Capsule selected."
              description="Save a Capsule from your workspace before preparing a handoff."
              action={
                <Link
                  href="/workspace"
                  className={cn(
                    buttonVariants({ size: "lg" }),
                    "min-h-11 rounded-[10px] bg-primary px-5 text-primary-foreground hover:bg-primary-hover"
                  )}
                >
                  Go to workspace
                </Link>
              }
            />
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {/* Page header */}
            <div className="flex flex-col justify-between gap-3 border-b border-border pb-5 sm:flex-row sm:items-center">
              <div className="flex min-w-0 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
                    {capsule.name}
                  </h1>
                  <VersionBadge version={capsuleVersion.version} />
                </div>
                <p className="text-sm text-foreground-secondary">
                  Project:{" "}
                  {project?.name ?? capsuleVersion.payload_json.project.name}
                </p>
              </div>

              <Link
                href="/workspace"
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "min-h-11 w-fit gap-1.5 rounded-[10px] border-border-strong bg-surface px-4 text-sm sm:min-h-9"
                )}
              >
                <ArrowLeft className="size-4" />
                <span>Back to workspace</span>
              </Link>
            </div>

            {/* Desktop 2-column transfer workbench */}
            <div className="hidden gap-6 lg:grid lg:grid-cols-12 lg:items-start">
              <div className="min-w-0 lg:col-span-6">{configColumn}</div>
              <div className="min-w-0 lg:col-span-6">{previewColumn}</div>
            </div>

            {/* Mobile/Tablet: Configuration | Preview tabs */}
            <div className="lg:hidden">
              <Tabs
                value={mobileTab}
                onValueChange={(val) => {
                  if (val === "config" || val === "preview") {
                    setMobileTab(val);
                  }
                }}
              >
                <TabsList className="mb-4 grid h-11 w-full grid-cols-2 rounded-[10px] border border-border bg-surface-secondary p-1">
                  <TabsTrigger
                    value="config"
                    className="rounded-[7px] text-xs font-medium"
                  >
                    Configuration &amp; Scope
                  </TabsTrigger>
                  <TabsTrigger
                    value="preview"
                    className="rounded-[7px] text-xs font-medium"
                  >
                    Handoff Preview
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="config">{configColumn}</TabsContent>
                <TabsContent value="preview">{previewColumn}</TabsContent>
              </Tabs>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
