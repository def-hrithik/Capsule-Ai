export interface RedactionResult {
  text: string;
  count: number;
  kinds: string[];
}

interface RedactionRule {
  readonly kind: string;
  readonly pattern: RegExp;
  readonly replace: (match: string, ...groups: string[]) => string;
}

const REDACTION_RULES: readonly RedactionRule[] = [
  {
    kind: "pem_private_key",
    pattern:
      /-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z0-9 ]*PRIVATE KEY-----/g,
    replace: () => "[REDACTED:pem_private_key]",
  },
  {
    kind: "jwt",
    pattern: /\beyJ[A-Za-z0-9_-]{8,}\.eyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g,
    replace: () => "[REDACTED:jwt]",
  },
  {
    kind: "bearer_token",
    pattern: /\b(Bearer)\s+([A-Za-z0-9._~+/=-]{12,})/gi,
    replace: (_match, prefix) => `${prefix} [REDACTED:bearer_token]`,
  },
  {
    kind: "google_api_key",
    pattern: /\bAIza[0-9A-Za-z_-]{20,}\b/g,
    replace: () => "[REDACTED:google_api_key]",
  },
  {
    kind: "github_token",
    pattern: /\b(?:ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/g,
    replace: () => "[REDACTED:github_token]",
  },
  {
    kind: "aws_access_key",
    pattern: /\bAKIA[0-9A-Z]{16}\b/g,
    replace: () => "[REDACTED:aws_access_key]",
  },
  {
    kind: "api_key",
    pattern: /\bsk-(?:proj-|ant-|live-|test-)?[A-Za-z0-9_-]{16,}\b/g,
    replace: () => "[REDACTED:api_key]",
  },
  {
    kind: "url_password",
    pattern: /([a-zA-Z][a-zA-Z0-9+.-]*:\/\/[^:\s/@]+:)([^@\s/]+)(@)/g,
    replace: (_match, before, _secret, after) =>
      `${before}[REDACTED:url_password]${after}`,
  },
  {
    kind: "env_secret",
    pattern:
      /^(\s*(?:export\s+)?[A-Z0-9_]*(?:SECRET|TOKEN|PASSWORD|API_KEY)[A-Z0-9_]*\s*=\s*)(.+)$/gm,
    replace: (_match, prefix, value) => {
      const trimmed = value.trim();
      if (!trimmed || trimmed.startsWith("[REDACTED:")) {
        return `${prefix}${value}`;
      }
      return `${prefix}[REDACTED:env_secret]`;
    },
  },
];

/**
 * Best-effort browser-side redaction before uploading or storing transcripts.
 */
export function redactText(input: string): RedactionResult {
  let output = input;
  let totalCount = 0;
  const detectedKinds = new Set<string>();

  for (const rule of REDACTION_RULES) {
    output = output.replace(rule.pattern, (...args: unknown[]) => {
      const match = typeof args[0] === "string" ? args[0] : "";
      const groups = args
        .slice(1, -2)
        .filter((item): item is string => typeof item === "string");
      const replacement = rule.replace(match, ...groups);
      if (replacement !== match) {
        totalCount += 1;
        detectedKinds.add(rule.kind);
      }
      return replacement;
    });
  }

  return {
    text: output,
    count: totalCount,
    kinds: [...detectedKinds],
  };
}
