"use client";

import * as React from "react";
import { FolderPlus, Search } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import type { CreateProjectRequest, ProjectWithCounts } from "@/types/capsule";

export interface ProjectListProps {
  projects: readonly ProjectWithCounts[];
  selectedProjectId: string | null;
  onSelectProject: (projectId: string) => void;
  onCreateProject: (input: CreateProjectRequest) => Promise<void>;
  isCreateOpen?: boolean;
  onCreateOpenChange?: (open: boolean) => void;
  className?: string;
}

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function ProjectList({
  projects,
  selectedProjectId,
  onSelectProject,
  onCreateProject,
  isCreateOpen,
  onCreateOpenChange,
  className,
}: ProjectListProps) {
  const [query, setQuery] = React.useState("");
  const [internalOpen, setInternalOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [goal, setGoal] = React.useState("");
  const [constraintsText, setConstraintsText] = React.useState("");
  const [formError, setFormError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const open = isCreateOpen ?? internalOpen;
  const setOpen = onCreateOpenChange ?? setInternalOpen;

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.description?.toLowerCase().includes(q) ?? false)
    );
  }, [projects, query]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      setFormError("Project name is required.");
      return;
    }

    setFormError(null);
    setIsSubmitting(true);
    try {
      const constraints = constraintsText
        .split(/\r?\n/)
        .map((c) => c.trim())
        .filter((c) => c.length > 0);

      await onCreateProject({
        name: trimmedName,
        description: description.trim() || null,
        goal: goal.trim(),
        constraints,
      });
      setName("");
      setDescription("");
      setGoal("");
      setConstraintsText("");
      setOpen(false);
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Could not create project."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={cn("flex h-full min-w-0 flex-col gap-3", className)}>
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-mono text-xs font-medium uppercase tracking-wider text-text-muted">
          Projects
        </h2>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger
            render={
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="min-h-11 gap-1.5 rounded-lg border-border-strong bg-surface px-2.5 text-xs font-medium sm:min-h-8"
              />
            }
          >
            <FolderPlus className="size-3.5" />
            <span>New project</span>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Create project</DialogTitle>
              <DialogDescription>
                Organize conversations, extracted memories, and versioned
                Capsules under one project.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="new-project-name"
                  className="text-sm font-medium text-foreground"
                >
                  Project name <span className="text-error">*</span>
                </label>
                <Input
                  id="new-project-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Billing Service"
                  maxLength={120}
                  aria-invalid={Boolean(formError)}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="new-project-desc"
                  className="text-sm font-medium text-foreground"
                >
                  Short description
                </label>
                <Input
                  id="new-project-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Optional summary"
                  maxLength={200}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="new-project-goal"
                  className="text-sm font-medium text-foreground"
                >
                  Project goal
                </label>
                <Textarea
                  id="new-project-goal"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  placeholder="What is this project trying to build?"
                  rows={2}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="new-project-constraints"
                  className="text-sm font-medium text-foreground"
                >
                  Constraints (one per line)
                </label>
                <Textarea
                  id="new-project-constraints"
                  value={constraintsText}
                  onChange={(e) => setConstraintsText(e.target.value)}
                  placeholder="Strict TypeScript&#10;No vendor SDKs outside providers/"
                  rows={3}
                />
              </div>

              {formError ? (
                <p role="alert" className="text-sm text-error">
                  {formError}
                </p>
              ) : null}

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                  className="min-h-11 sm:min-h-9"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="min-h-11 bg-primary text-primary-foreground hover:bg-primary-hover sm:min-h-9"
                >
                  {isSubmitting ? "Creating..." : "Create project"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-text-muted" />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter projects..."
          aria-label="Filter projects"
          className="h-9 pl-8 text-sm"
        />
      </div>

      <ScrollArea className="flex-1 pr-1">
        {filtered.length === 0 ? (
          <p className="py-6 text-center text-xs text-text-muted">
            {projects.length === 0
              ? "No projects yet."
              : "No matching projects."}
          </p>
        ) : (
          <ul className="flex flex-col gap-1.5" role="list">
            {filtered.map((project) => {
              const isSelected = project.id === selectedProjectId;
              return (
                <li key={project.id}>
                  <button
                    type="button"
                    onClick={() => onSelectProject(project.id)}
                    aria-current={isSelected ? "true" : undefined}
                    className={cn(
                      "flex min-h-11 w-full min-w-0 flex-col gap-1 rounded-[10px] border px-3 py-2.5 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      isSelected
                        ? "border-primary bg-surface"
                        : "border-transparent bg-transparent hover:border-border hover:bg-surface/60"
                    )}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="truncate text-sm font-medium text-foreground">
                        {project.name}
                      </span>
                      <span className="shrink-0 font-mono text-xs text-text-muted">
                        {formatShortDate(project.updated_at)}
                      </span>
                    </div>
                    {project.description ? (
                      <p className="line-clamp-1 text-xs text-foreground-secondary">
                        {project.description}
                      </p>
                    ) : null}
                    <p className="font-mono text-xs text-text-muted">
                      {project.counts.conversations} conv ·{" "}
                      {project.counts.memories} mem
                    </p>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </ScrollArea>
    </div>
  );
}
