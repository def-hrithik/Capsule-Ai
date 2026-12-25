import { describe, expect, it } from "vitest";
import {
  buildContextCapsule,
  buildHandoffPrompt,
  capsuleToMarkdown,
  projectMemory,
} from "@/lib/capsuleMarkdown";
import { SEED_MEMORIES, createSeedVersions } from "@/data/capsule";
import { SEED_PROJECTS } from "@/data/projects";

describe("capsuleMarkdown & projectMemory", () => {
  it("excludes superseded and archived memories from active projections", () => {
    const memories = SEED_MEMORIES.filter(
      (m) => m.project_id === "proj-ecommerce"
    ).map((m) =>
      m.id === "mem-ec-task-parser" ? { ...m, status: "archived" as const } : m
    );

    const projected = projectMemory(memories);
    expect(projected.architecture.database).toBe("PostgreSQL 17 + pgvector");
    expect(
      projected.current_tasks.some((t) =>
        t.task.includes("conversation export parsing")
      )
    ).toBe(false);
    // Archived items are omitted from ContextCapsule.memory while superseded remains traceable
    expect(
      projected.memory.some((m) => m.id === "mem-ec-arch-db-old")
    ).toBe(true);
    expect(
      projected.memory.some((m) => m.id === "mem-ec-task-parser")
    ).toBe(false);
  });

  it("renders all documented sections in Markdown and omits completed tasks", () => {
    const project = SEED_PROJECTS[0];
    if (!project) throw new Error("Missing seed project");
    const memories = SEED_MEMORIES.filter(
      (m) => m.project_id === project.id
    ).map((m) =>
      m.id === "mem-ec-task-parser"
        ? { ...m, task_status: "completed" as const }
        : m
    );

    const capsule = buildContextCapsule(project, memories);
    const md = capsuleToMarkdown(capsule);

    expect(md).toContain("## Goal");
    expect(md).toContain("## Constraints");
    expect(md).toContain("## Stack");
    expect(md).toContain("## Decisions");
    expect(md).toContain("## Open tasks");
    expect(md).toContain("## Conventions");
    expect(md).toContain("## Open questions");
    expect(md).toContain("## Next step");
    expect(md).not.toContain("Implement conversation export parsing");
  });

  it("respects selected memory_ids in handoff prompt while keeping mandatory constraints", () => {
    const versions = createSeedVersions(SEED_PROJECTS);
    const v2 = versions.find((v) => v.version === 2);
    if (!v2) throw new Error("Missing v2");

    const handoff = buildHandoffPrompt({
      capsuleVersion: v2,
      sourceProvider: "openai",
      targetProvider: "gemini",
      workflowIntent: "Verify Stripe signature",
      memoryIds: ["mem-ec-dec-auth"],
    });

    expect(handoff.handoff_prompt).toContain("Constraints (mandatory)");
    expect(handoff.handoff_prompt).toContain("Conventions (mandatory)");
    expect(handoff.handoff_prompt).toContain("HS256 JWT");
    expect(handoff.handoff_prompt).not.toContain("PostgreSQL 17 + pgvector");
    expect(handoff.handoff_prompt).toContain("Verify Stripe signature");
  });
});
