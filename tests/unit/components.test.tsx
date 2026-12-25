import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CapsuleCodeViewer } from "@/components/shared/CapsuleCodeViewer";
import { CopyButton } from "@/components/shared/CopyButton";
import { TooltipProvider } from "@/components/ui/tooltip";
import { MemoryItemCard } from "@/components/workspace/MemoryItemCard";
import { createSeedVersions } from "@/data/capsule";
import { SEED_PROJECTS } from "@/data/projects";
import type { Memory } from "@/types/capsule";

function withProviders(ui: React.ReactNode) {
  return <TooltipProvider>{ui}</TooltipProvider>;
}

describe("UI components", () => {
  it("CopyButton copies text and handles clipboard rejection", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValueOnce(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });

    render(<CopyButton value="hello capsule" label="Copy text" />);
    await user.click(screen.getByRole("button", { name: "Copy text" }));
    expect(writeText).toHaveBeenCalledWith("hello capsule");
    expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();

    writeText.mockRejectedValueOnce(new Error("denied"));
    await user.click(screen.getByRole("button", { name: "Copied" }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledTimes(2);
    });
  });

  it("CapsuleCodeViewer handles empty, loading, error, retry, and format toggle", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const { rerender } = render(<CapsuleCodeViewer capsule={null} />);
    expect(screen.getByText("No capsule yet")).toBeInTheDocument();

    rerender(
      <CapsuleCodeViewer
        capsule={null}
        status="error"
        errorMessage="Load error"
        onRetry={onRetry}
      />
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Load error");
    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    const version = createSeedVersions(SEED_PROJECTS)[0];
    if (!version) throw new Error("Missing seed version");
    rerender(
      <CapsuleCodeViewer
        capsule={version.payload_json}
        version={version.version}
      />
    );
    expect(screen.getByLabelText("Capsule Markdown preview")).toBeInTheDocument();
    await user.click(screen.getByRole("tab", { name: "JSON" }));
    expect(screen.getByLabelText("Capsule JSON preview")).toHaveTextContent(
      '"capsule_version": "1.0"'
    );
  });

  it("MemoryItemCard displays confidence thresholds at 0.59, 0.60, 0.85, and null", () => {
    const baseMemory: Memory = {
      id: "mem-test",
      project_id: "proj-1",
      type: "decision",
      content: "Use strict TypeScript",
      key: null,
      rationale: "Catches schema drift",
      confidence: 0.59,
      task_status: null,
      status: "active",
      source: null,
      importance: 0.9,
      user_edited: false,
      created_at: "2026-12-24T00:00:00Z",
      updated_at: "2026-12-24T00:00:00Z",
    };

    const onUpdate = vi.fn().mockResolvedValue(undefined);
    const onDelete = vi.fn().mockResolvedValue(undefined);

    const { rerender } = render(
      withProviders(
        <MemoryItemCard item={baseMemory} onUpdate={onUpdate} onDelete={onDelete} />
      )
    );
    expect(screen.getByText("Check this (0.59)")).toBeInTheDocument();
    expect(screen.getByText("Source unavailable")).toBeInTheDocument();

    rerender(
      withProviders(
        <MemoryItemCard
          item={{ ...baseMemory, confidence: 0.6 }}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      )
    );
    expect(screen.getByText("Medium (0.60)")).toBeInTheDocument();

    rerender(
      withProviders(
        <MemoryItemCard
          item={{ ...baseMemory, confidence: 0.85 }}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      )
    );
    expect(screen.getByText("High (0.85)")).toBeInTheDocument();

    rerender(
      withProviders(
        <MemoryItemCard
          item={{ ...baseMemory, confidence: null }}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      )
    );
    expect(screen.getByText("Not scored")).toBeInTheDocument();
  });
});
