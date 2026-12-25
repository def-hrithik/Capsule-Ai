import { beforeEach, describe, expect, it } from "vitest";
import { ApiError } from "@/services/apiError";
import {
  mockCapsuleApi,
  resetMockStore,
  setMockDelayRange,
  setSimulatedFailure,
} from "@/services/mockCapsuleApi";

describe("mockCapsuleApi end-to-end flow", () => {
  beforeEach(() => {
    setMockDelayRange(0, 0);
    setSimulatedFailure(null);
    resetMockStore();
  });

  it("supports project creation, ingest, extraction, memory edit, immutable versioning, and transfer", async () => {
    const project = await mockCapsuleApi.createProject({
      name: "Search API",
      description: "Hybrid vector search",
      goal: "Low latency docs retrieval",
      constraints: ["Use TypeScript strict mode"],
    });

    await expect(
      mockCapsuleApi.createProject({ name: "Search API" })
    ).rejects.toBeInstanceOf(ApiError);

    const ingestRes = await mockCapsuleApi.ingest(project.id, {
      source_format: "paste",
      source_provider: "openai",
      title: "Architecture Chat",
      content:
        "You: Use PostgreSQL 17 with pgvector for search.\nChatGPT: Agreed. Task: implement query ranker.",
    });
    expect(ingestRes.duplicate).toBe(false);

    const jobStart = await mockCapsuleApi.extract(ingestRes.conversation.id);
    let job = jobStart;
    while (job.status === "queued" || job.status === "running") {
      job = await mockCapsuleApi.getJob(job.id);
    }
    expect(job.status).toBe("succeeded");

    const memPage = await mockCapsuleApi.listMemories(project.id);
    expect(memPage.items.length).toBeGreaterThan(0);
    const firstMem = memPage.items[0];
    if (!firstMem) throw new Error("Expected extracted memory");

    const edited = await mockCapsuleApi.updateMemory(firstMem.id, {
      content: `${firstMem.content} (verified)`,
    });
    expect(edited.user_edited).toBe(true);

    const savedV1 = await mockCapsuleApi.createCapsule(
      project.id,
      {
        capsule_id: null,
        name: "Main",
        base_version: null,
        workflow_intent: "Build ranker",
      },
      "idem-1"
    );
    expect(savedV1.version.version).toBe(1);

    // Stale base_version raises 409 version_conflict
    await expect(
      mockCapsuleApi.createCapsule(
        project.id,
        {
          capsule_id: savedV1.capsule.id,
          name: "Main",
          base_version: null,
          workflow_intent: "Stale attempt",
        },
        "idem-2"
      )
    ).rejects.toMatchObject({ status: 409, code: "version_conflict" });

    const transfer = await mockCapsuleApi.transfer(
      savedV1.capsule.id,
      {
        version: 1,
        source_provider: "openai",
        target_provider: "gemini",
        workflow_intent: "Build ranker",
        memory_ids: [firstMem.id],
        dry_run: true,
      },
      "xfer-1"
    );
    expect(transfer.handoff_prompt).toContain("Build ranker");
  });

  it("preserves prior state when simulated extraction failure triggers", async () => {
    setSimulatedFailure("extract");
    const convs = await mockCapsuleApi.listConversations("proj-ecommerce");
    const firstConv = convs.items[0];
    if (!firstConv) throw new Error("Expected seed conversation");

    const job = await mockCapsuleApi.extract(firstConv.id);
    const failed = await mockCapsuleApi.getJob(job.id);
    expect(failed.status).toBe("failed");
    expect(failed.error?.code).toBe("extraction_failed");
  });
});
