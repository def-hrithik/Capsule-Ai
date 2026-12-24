import { ArrowDown, ArrowRight } from "lucide-react";
import { cn } from "cn";
import { ENGINEERING_CONTENT, type ArchitectureNode } from "@/content/architecture";

function NodeCard({ node }: { node: ArchitectureNode }) {
  const isImplemented = node.status === "implemented";

  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-1.5 rounded-[10px] border p-4",
        isImplemented
          ? "border-primary bg-surface"
          : "border-border bg-background"
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[13px] text-text-muted">
          {node.layer}
        </span>
        <span
          className={cn(
            "font-mono text-[13px]",
            isImplemented ? "text-primary" : "text-text-muted"
          )}
        >
          {isImplemented ? "Implemented" : "Planned"}
        </span>
      </div>
      <h4 className="text-[15px] font-semibold text-foreground">{node.name}</h4>
      <p className="text-sm text-foreground-secondary">{node.detail}</p>
    </div>
  );
}

export function ArchitectureDiagram() {
  const [webNode, extNode, apiNode, engineNode, dbNode, providersNode] =
    ENGINEERING_CONTENT.architectureNodes;

  return (
    <div
      aria-label="Capsule AI system architecture diagram"
      className="rounded-[12px] border border-border bg-surface p-5 sm:p-6"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold text-foreground [overflow-wrap:anywhere]">
            System Topology (docs/SYSTEM_ARCHITECTURE.md)
          </h3>
          <p className="font-mono text-[13px] text-text-muted [overflow-wrap:anywhere]">
            Contract-first boundary via REST /api/v1 with snake_case JSON
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4 font-mono text-[13px]">
          <span className="inline-flex items-center gap-2 text-foreground">
            <span
              aria-hidden="true"
              className="size-2.5 rounded-xs border border-primary bg-primary/20"
            />
            Implemented
          </span>
          <span className="inline-flex items-center gap-2 text-foreground-secondary">
            <span
              aria-hidden="true"
              className="size-2.5 rounded-xs border border-border-strong bg-background"
            />
            Planned (docs)
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-[1fr_auto_1.25fr_auto_1fr] lg:items-center">
        {/* Clients Column */}
        <div className="flex min-w-0 flex-col gap-3">
          {webNode ? <NodeCard node={webNode} /> : null}
          {extNode ? <NodeCard node={extNode} /> : null}
        </div>

        {/* Connector 1 */}
        <div
          aria-hidden="true"
          className="flex items-center justify-center text-text-muted"
        >
          <ArrowDown className="size-4 lg:hidden" />
          <ArrowRight className="hidden size-4 lg:block" />
        </div>

        {/* Backend + AI Engine Column */}
        <div className="flex min-w-0 flex-col gap-3 rounded-[12px] border border-dashed border-border-strong bg-surface-secondary p-3.5">
          <span className="font-mono text-[13px] text-text-muted">
            API &amp; Processing Boundary
          </span>
          {apiNode ? <NodeCard node={apiNode} /> : null}
          {engineNode ? <NodeCard node={engineNode} /> : null}
        </div>

        {/* Connector 2 */}
        <div
          aria-hidden="true"
          className="flex items-center justify-center text-text-muted"
        >
          <ArrowDown className="size-4 lg:hidden" />
          <ArrowRight className="hidden size-4 lg:block" />
        </div>

        {/* Data & Providers Column */}
        <div className="flex min-w-0 flex-col gap-3">
          {dbNode ? <NodeCard node={dbNode} /> : null}
          {providersNode ? <NodeCard node={providersNode} /> : null}
        </div>
      </div>
    </div>
  );
}
