"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { MemoryItem, MemoryType } from "@/types/capsule";

export interface MemoryScopeListProps {
  memories: readonly MemoryItem[];
  selectedIds: ReadonlySet<string>;
  onToggle: (id: string, included: boolean) => void;
  onIncludeAll: () => void;
  onIncludeNone: () => void;
}

const GROUPS: ReadonlyArray<{ type: MemoryType; title: string }> = [
  { type: "architecture", title: "Architecture" },
  { type: "decision", title: "Decisions" },
  { type: "task", title: "Tasks" },
  { type: "preference", title: "Preferences" },
];

export function MemoryScopeList({
  memories,
  selectedIds,
  onToggle,
  onIncludeAll,
  onIncludeNone,
}: MemoryScopeListProps) {
  const activeMemories = React.useMemo(
    () => memories.filter((m) => m.status === "active"),
    [memories]
  );

  return (
    <div className="flex min-w-0 flex-col gap-4 rounded-[12px] border border-border bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-foreground">
            Memory scope
          </h2>
          <p className="text-xs text-foreground-secondary">
            Mandatory goal, constraints, and conventions always stay included.
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onIncludeAll}
            className="min-h-11 rounded-[10px] px-3 text-xs sm:min-h-8"
          >
            Include all
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onIncludeNone}
            className="min-h-11 rounded-[10px] px-3 text-xs sm:min-h-8"
          >
            Include none
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        {GROUPS.map((group) => {
          const items = activeMemories.filter((m) => m.type === group.type);
          if (items.length === 0) return null;

          return (
            <div key={group.type} className="flex flex-col gap-2">
              <h3 className="font-mono text-xs font-medium uppercase tracking-wider text-primary">
                {group.title} ({items.length})
              </h3>
              <ul className="divide-y divide-border overflow-hidden rounded-[10px] border border-border bg-background">
                {items.map((item) => {
                  const checked = selectedIds.has(item.id);
                  const switchId = `scope-${item.id}`;
                  return (
                    <li
                      key={item.id}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                    >
                      <label
                        htmlFor={switchId}
                        className="min-w-0 flex-1 cursor-pointer text-sm text-foreground"
                      >
                        <span className="block wrap-break-word">
                          {item.type === "architecture" && item.key
                            ? `${item.key}: ${item.content}`
                            : item.content}
                        </span>
                        {item.rationale ? (
                          <span className="mt-0.5 block text-xs text-foreground-secondary">
                            {item.rationale}
                          </span>
                        ) : null}
                      </label>
                      <Switch
                        id={switchId}
                        checked={checked}
                        aria-label={`Include ${item.content}`}
                        onCheckedChange={(nextChecked) =>
                          onToggle(item.id, nextChecked)
                        }
                      />
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
}
