import { describe, expect, it } from "vitest";
import { parseAndRedactTranscript } from "@/lib/parser";

describe("parseAndRedactTranscript", () => {
  it("parses paste markers and ignores markers inside fenced code blocks", () => {
    const raw = [
      "You: Let's use PostgreSQL 17.",
      "```md",
      "Assistant: this line is inside a code block and should not split",
      "```",
      "ChatGPT: Sounds good. Avoid sk-proj-secretvalue1234567890 in logs.",
    ].join("\n");

    const result = parseAndRedactTranscript(raw, "paste");
    expect(result.messages).toHaveLength(2);
    expect(result.messages[0]?.role).toBe("user");
    expect(result.messages[1]?.role).toBe("assistant");
    expect(result.redactionCount).toBe(1);
    expect(result.messages[1]?.content).toContain("[REDACTED:api_key]");
  });

  it("walks ChatGPT tree export from current_node back to root", () => {
    const exportJson = JSON.stringify({
      title: "Sample Export",
      current_node: "n3",
      mapping: {
        n1: {
          parent: null,
          message: {
            author: { role: "user" },
            create_time: 1700000000,
            content: { parts: ["First prompt"] },
          },
        },
        n2_abandoned: {
          parent: "n1",
          message: {
            author: { role: "assistant" },
            content: { parts: ["Abandoned branch"] },
          },
        },
        n2: {
          parent: "n1",
          message: {
            author: { role: "assistant" },
            content: { parts: ["Chosen reply"] },
          },
        },
        n3: {
          parent: "n2",
          message: {
            author: { role: "user" },
            content: { parts: ["Follow up"] },
          },
        },
      },
    });

    const result = parseAndRedactTranscript(exportJson, "chatgpt_export");
    expect(result.inferredTitle).toBe("Sample Export");
    expect(result.messages.map((m) => m.content)).toEqual([
      "First prompt",
      "Chosen reply",
      "Follow up",
    ]);
  });

  it("rejects empty transcripts and invalid JSON exports", () => {
    expect(() => parseAndRedactTranscript("   ", "paste")).toThrow();
    expect(() =>
      parseAndRedactTranscript("{bad json", "chatgpt_export")
    ).toThrow(/Invalid JSON/);
  });
});
