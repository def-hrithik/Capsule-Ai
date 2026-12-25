/**
 * Client-side character-based token estimate (~4 chars/token).
 * Exact o200k_base counts happen on the backend in live mode.
 */
export function estimateTokens(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) {
    return 0;
  }
  return Math.max(1, Math.ceil(trimmed.length / 4));
}

export function calculateCompressionRatio(
  originalTokens: number,
  capsuleTokens: number
): number {
  if (capsuleTokens <= 0 || originalTokens <= 0) {
    return 1;
  }
  return Number((originalTokens / capsuleTokens).toFixed(2));
}
