import { redactText } from "@/lib/redact";
import { estimateTokens } from "@/lib/tokens";
import {
  ChatMessageSchema,
  type ChatMessage,
  type SourceFormat,
} from "@/types/capsule";

export const MAX_INGEST_BYTES = 10 * 1024 * 1024;
export const MAX_INGEST_MESSAGES = 5000;

export interface ParsedPreview {
  messages: ChatMessage[];
  detectedFormat: SourceFormat;
  warnings: string[];
  redactionCount: number;
  redactionKinds: string[];
  estimatedTokens: number;
}

const PASTE_MARKER_REGEX =
  /^(You|User|Human|ChatGPT|Assistant|Claude|Gemini|## User|## Assistant)\s*:?\s*(.*)$/i;

function mapMarkerToRole(marker: string): "user" | "assistant" {
  const normalized = marker.trim().toLowerCase();
  if (
    normalized === "you" ||
    normalized === "user" ||
    normalized === "human" ||
    normalized === "## user"
  ) {
    return "user";
  }
  return "assistant";
}

function parsePasteTranscript(raw: string): {
  messages: ChatMessage[];
  warnings: string[];
} {
  const lines = raw.split(/\r?\n/);
  const messages: ChatMessage[] = [];
  const warnings: string[] = [];

  let inFence = false;
  let currentRole: "user" | "assistant" | null = null;
  let buffer: string[] = [];
  let foundMarker = false;

  const flush = () => {
    if (currentRole === null) {
      return;
    }
    const content = buffer.join("\n").trim();
    if (content.length > 0) {
      messages.push({ role: currentRole, content, timestamp: null });
    }
    buffer = [];
  };

  for (const line of lines) {
    if (line.trimStart().startsWith("```")) {
      inFence = !inFence;
    }

    if (!inFence) {
      const match = PASTE_MARKER_REGEX.exec(line.trimStart());
      if (match && match[1]) {
        const marker = match[1];
        const isHeading = marker.startsWith("##");
        const hasColon = line.trimStart().slice(marker.length).startsWith(":");
        if (isHeading || hasColon) {
          foundMarker = true;
          flush();
          currentRole = mapMarkerToRole(marker);
          const rest = (match[2] ?? "").trim();
          if (rest) {
            buffer.push(rest);
          }
          continue;
        }
      }
    }

    if (currentRole === null) {
      currentRole = "user";
    }
    buffer.push(line);
  }

  flush();

  if (!foundMarker && messages.length > 0) {
    warnings.push(
      "No role markers detected (e.g. You: / Assistant:). Imported as a single user message."
    );
  }

  return { messages, warnings };
}

interface ChatGptNode {
  parent?: string | null;
  message?: {
    author?: { role?: string };
    create_time?: number | null;
    content?: { parts?: unknown[]; text?: string };
  } | null;
}

function parseChatGptExport(rawJson: string): {
  messages: ChatMessage[];
  warnings: string[];
  title?: string;
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error("Invalid JSON file. Please upload a valid JSON export.");
  }

  const rootCandidate = Array.isArray(parsed) ? parsed[0] : parsed;
  if (
    !rootCandidate ||
    typeof rootCandidate !== "object" ||
    !("mapping" in rootCandidate) ||
    !("current_node" in rootCandidate)
  ) {
    throw new Error(
      "Unsupported ChatGPT export format. Expected a conversation object with mapping and current_node."
    );
  }

  const conv = rootCandidate as {
    title?: unknown;
    current_node?: unknown;
    mapping?: Record<string, ChatGptNode>;
  };

  if (
    typeof conv.current_node !== "string" ||
    !conv.mapping ||
    typeof conv.mapping !== "object"
  ) {
    throw new Error("ChatGPT export is missing valid mapping nodes.");
  }

  const chain: ChatGptNode[] = [];
  const visited = new Set<string>();
  let cursor: string | null | undefined = conv.current_node;

  while (cursor && !visited.has(cursor)) {
    visited.add(cursor);
    const node: ChatGptNode | undefined = conv.mapping[cursor];
    if (!node) {
      break;
    }
    chain.push(node);
    cursor = node.parent;
  }

  chain.reverse();

  const messages: ChatMessage[] = [];
  for (const node of chain) {
    const msg = node.message;
    if (!msg) continue;
    const rawRole = msg.author?.role;
    if (rawRole !== "user" && rawRole !== "assistant" && rawRole !== "system") {
      continue;
    }

    let text = "";
    if (Array.isArray(msg.content?.parts)) {
      text = msg.content.parts
        .filter((part): part is string => typeof part === "string")
        .join("\n")
        .trim();
    } else if (typeof msg.content?.text === "string") {
      text = msg.content.text.trim();
    }

    if (!text) continue;

    const timestamp =
      typeof msg.create_time === "number"
        ? new Date(msg.create_time * 1000).toISOString()
        : null;

    messages.push({ role: rawRole, content: text, timestamp });
  }

  if (messages.length === 0) {
    throw new Error("No readable user or assistant messages found in export.");
  }

  const warnings: string[] = [];
  if (Array.isArray(parsed) && parsed.length > 1) {
    warnings.push(
      `Detected ${parsed.length} conversations in export. Imported the first conversation only.`
    );
  }

  return {
    messages,
    warnings,
    title: typeof conv.title === "string" ? conv.title : undefined,
  };
}

function parseStructuredMessagesJson(rawJson: string): {
  messages: ChatMessage[];
  warnings: string[];
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error("Invalid JSON file. Could not parse structured messages.");
  }

  const candidateArray = Array.isArray(parsed)
    ? parsed
    : parsed &&
        typeof parsed === "object" &&
        "messages" in parsed &&
        Array.isArray((parsed as { messages: unknown }).messages)
      ? (parsed as { messages: unknown[] }).messages
      : null;

  if (!candidateArray) {
    throw new Error(
      'Expected an array of { role, content, timestamp? } objects or { "messages": [...] }.'
    );
  }

  const messages: ChatMessage[] = [];
  for (const item of candidateArray) {
    const safeObj =
      item && typeof item === "object"
        ? {
            role: (item as Record<string, unknown>).role,
            content: (item as Record<string, unknown>).content,
            timestamp:
              typeof (item as Record<string, unknown>).timestamp === "string"
                ? ((item as Record<string, unknown>).timestamp as string)
                : null,
          }
        : item;
    const res = ChatMessageSchema.safeParse(safeObj);
    if (!res.success) {
      throw new Error(
        "Each message must include role (user|assistant|system) and string content."
      );
    }
    if (res.data.content.trim().length > 0) {
      messages.push({
        role: res.data.role,
        content: res.data.content.trim(),
        timestamp: res.data.timestamp,
      });
    }
  }

  if (messages.length === 0) {
    throw new Error("Structured message list contains no non-empty messages.");
  }

  return { messages, warnings: [] };
}

export function parseAndRedactTranscript(
  rawInput: string,
  format: SourceFormat
): ParsedPreview & { inferredTitle?: string } {
  const byteSize = new TextEncoder().encode(rawInput).byteLength;
  if (byteSize > MAX_INGEST_BYTES) {
    throw new Error("Input exceeds the 10 MB maximum size limit.");
  }
  if (!rawInput.trim()) {
    throw new Error("Conversation content cannot be empty.");
  }

  let parsed: {
    messages: ChatMessage[];
    warnings: string[];
    title?: string;
  };

  if (format === "paste") {
    parsed = parsePasteTranscript(rawInput);
  } else if (format === "chatgpt_export") {
    parsed = parseChatGptExport(rawInput);
  } else {
    parsed = parseStructuredMessagesJson(rawInput);
  }

  if (parsed.messages.length === 0) {
    throw new Error("No non-empty messages could be parsed.");
  }
  if (parsed.messages.length > MAX_INGEST_MESSAGES) {
    throw new Error(
      `Conversation exceeds the ${MAX_INGEST_MESSAGES.toLocaleString()} message limit.`
    );
  }

  let redactionCount = 0;
  const kindSet = new Set<string>();
  let estimatedTokens = 0;

  const redactedMessages: ChatMessage[] = parsed.messages.map((msg) => {
    const res = redactText(msg.content);
    redactionCount += res.count;
    res.kinds.forEach((k) => kindSet.add(k));
    estimatedTokens += estimateTokens(res.text);
    return {
      role: msg.role,
      content: res.text,
      timestamp: msg.timestamp,
    };
  });

  const firstUserMsg = redactedMessages.find((m) => m.role === "user");
  const fallbackTitle = firstUserMsg
    ? firstUserMsg.content.split(/\r?\n/)[0]?.slice(0, 64)
    : undefined;

  return {
    messages: redactedMessages,
    detectedFormat: format,
    warnings: parsed.warnings,
    redactionCount,
    redactionKinds: [...kindSet],
    estimatedTokens,
    inferredTitle: parsed.title ?? fallbackTitle,
  };
}
