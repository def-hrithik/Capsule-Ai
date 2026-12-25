"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Save } from "lucide-react";
import { cn } from "cn";
import { CapsuleCodeViewer } from "@/components/shared/CapsuleCodeViewer";
import { ErrorState } from "@/components/shared/ErrorState";
import { VersionBadge } from "@/components/shared/VersionBadge";
import { VersionHistory } from "@/components/workspace/VersionHistory";
import { Button, buttonVariants } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type {
  Capsule,
  CapsuleVersion,
  ContextCapsule,
  VersionSummary,
} from "@/types/capsule";

export interface CapsuleInspectorProps {
  capsule: Capsule | null;
  versions: readonly VersionSummary[];
  activeVersion: CapsuleVersion | null;
  draftPayload: ContextCapsule;
  isSaving: boolean;
  saveError: string | null;
  onSaveVersion: () => Promise<void>;
  onSelectVersion: (versionNumber: number) => void;
}

export function CapsuleInspector({
  capsule,
  versions,
  activeVersion,
  draftPayload,
  isSaving,
  saveError,
  onSaveVersion,
  onSelectVersion,
}: CapsuleInspectorProps) {
  const [inspectMode, setInspectMode] = React.useState<"structured" | "code">(
    "structured"
  );
  const [viewSource, setViewSource] = React.useState<"draft" | "version">(
    "version"
  );

  const effectiveSource = activeVersion ? viewSource : "draft";
  const latestVersionNum = capsule?.latest_version ?? 0;
  const isViewingOlderVersion =
    activeVersion !== null && activeVersion.version < latestVersionNum;

  const displayedCapsule: ContextCapsule =
    effectiveSource === "version" && activeVersion
      ? activeVersion.payload_json
      : draftPayload;

  const displayedVersionNum =
    effectiveSource === "version" && activeVersion
      ? activeVersion.version
      : undefined;

  return (
    <aside
      aria-label="Capsule inspector"
      className="flex min-w-0 flex-col gap-5 rounded-[12px] border border-border bg-surface p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-foreground">
            Capsule inspector
          </h2>
          {displayedVersionNum !== undefined ? (
            <VersionBadge
              version={displayedVersionNum}
              readonly={isViewingOlderVersion}
            />
          ) : (
            <span className="font-mono text-xs text-primary">Live draft</span>
          )}
        </div>

        <Button
          type="button"
          size="sm"
          disabled={isSaving}
          onClick={() => {
            setViewSource("version");
            void onSaveVersion();
          }}
          className="min-h-11 gap-1.5 rounded-[10px] bg-primary px-3.5 text-xs font-medium text-primary-foreground hover:bg-primary-hover sm:min-h-8"
        >
          <Save className="size-3.5" />
          <span>{isSaving ? "Saving..." : "Save version"}</span>
        </Button>
      </div>

      {saveError ? (
        <ErrorState message={saveError} onRetry={onSaveVersion} />
      ) : null}

      {activeVersion && capsule ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[10px] border border-border bg-background px-3 py-2">
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              variant={viewSource === "version" ? "secondary" : "ghost"}
              onClick={() => setViewSource("version")}
              className="min-h-9 px-2.5 text-xs sm:min-h-7"
            >
              Saved v{activeVersion.version}
            </Button>
            <Button
              type="button"
              size="sm"
              variant={viewSource === "draft" ? "secondary" : "ghost"}
              onClick={() => setViewSource("draft")}
              className="min-h-9 px-2.5 text-xs sm:min-h-7"
            >
              Live draft
            </Button>
          </div>

          <Link
            href={`/transfer?capsule=${capsule.id}&v=${activeVersion.version}`}
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "min-h-9 gap-1 rounded-lg border-border-strong bg-surface px-2.5 text-xs font-medium text-primary sm:min-h-7"
            )}
          >
            <span>Transfer this version</span>
            <ArrowRight className="size-3" />
          </Link>
        </div>
      ) : null}

      <Tabs
        value={inspectMode}
        onValueChange={(val) => {
          if (val === "structured" || val === "code") {
            setInspectMode(val);
          }
        }}
      >
        <TabsList className="grid h-10 w-full grid-cols-2 rounded-[10px] border border-border bg-surface-secondary p-1 sm:h-9">
          <TabsTrigger value="structured" className="rounded-[7px] text-xs">
            Structured view
          </TabsTrigger>
          <TabsTrigger value="code" className="rounded-[7px] text-xs">
            JSON / Markdown
          </TabsTrigger>
        </TabsList>

        <TabsContent value="structured" className="mt-3 flex flex-col gap-3">
          <div
            tabIndex={0}
            aria-label="Structured capsule preview"
            className="max-h-96 space-y-3 overflow-auto rounded-[10px] border border-border bg-background p-4 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div>
              <span className="font-mono text-text-muted">Goal</span>
              <p className="mt-0.5 text-foreground">
                {displayedCapsule.project.goal || "—"}
              </p>
            </div>

            {displayedCapsule.project.constraints.length > 0 ? (
              <div>
                <span className="font-mono text-text-muted">Constraints</span>
                <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-foreground-secondary">
                  {displayedCapsule.project.constraints.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {Object.keys(displayedCapsule.architecture).length > 0 ? (
              <div>
                <span className="font-mono text-text-muted">Architecture</span>
                <ul className="mt-0.5 space-y-1">
                  {Object.entries(displayedCapsule.architecture).map(
                    ([k, v]) => (
                      <li key={k} className="font-mono text-foreground">
                        <span className="text-text-muted">{k}: </span>
                        {v}
                      </li>
                    )
                  )}
                </ul>
              </div>
            ) : null}

            {displayedCapsule.technical_decisions.length > 0 ? (
              <div>
                <span className="font-mono text-text-muted">
                  Technical decisions (
                  {displayedCapsule.technical_decisions.length})
                </span>
                <ul className="mt-0.5 space-y-1 text-foreground">
                  {displayedCapsule.technical_decisions.map((d) => (
                    <li key={d.decision}>• {d.decision}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            {displayedCapsule.current_tasks.length > 0 ? (
              <div>
                <span className="font-mono text-text-muted">
                  Tasks ({displayedCapsule.current_tasks.length})
                </span>
                <ul className="mt-0.5 space-y-1 text-foreground-secondary">
                  {displayedCapsule.current_tasks.map((t) => (
                    <li key={t.task}>
                      [{t.status}] {t.task}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {displayedCapsule.conventions.length > 0 ? (
              <div>
                <span className="font-mono text-text-muted">Conventions</span>
                <ul className="mt-0.5 space-y-0.5 text-foreground-secondary">
                  {displayedCapsule.conventions.map((conv) => (
                    <li key={conv}>• {conv}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div>
              <span className="font-mono text-text-muted">
                Workflow intent
              </span>
              <p className="mt-0.5 text-foreground">
                {displayedCapsule.workflow_intent || "—"}
              </p>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="code" className="mt-3">
          <CapsuleCodeViewer
            capsule={displayedCapsule}
            version={displayedVersionNum}
            maxHeightClassName="max-h-96"
          />
        </TabsContent>
      </Tabs>

      <div className="flex flex-col gap-2 border-t border-border pt-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-mono text-xs font-medium uppercase tracking-wider text-text-muted">
            Version history
          </h3>
          <span className="font-mono text-xs text-text-muted">
            {versions.length} saved
          </span>
        </div>
        <VersionHistory
          versions={versions}
          selectedVersionNumber={activeVersion?.version ?? null}
          latestVersionNumber={latestVersionNum}
          onSelectVersion={(ver) => {
            setViewSource("version");
            onSelectVersion(ver);
          }}
        />
      </div>
    </aside>
  );
}
