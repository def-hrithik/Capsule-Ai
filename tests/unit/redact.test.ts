import { describe, expect, it } from "vitest";
import { redactText } from "@/lib/redact";

describe("redactText", () => {
  it("redacts API keys, JWTs, PEM blocks, URL passwords, and env secrets", () => {
    const fakePem = [
      "-----BEGIN RSA PRIVATE KEY-----",
      "MIIBOgIBAAJBALe7dummykeymaterial",
      "-----END RSA PRIVATE KEY-----",
    ].join("\n");

    const sample = [
      "OpenAI key: sk-proj-1234567890abcdefghij",
      "Gemini key: AIzaSyDummyGoogleApiKey123456789",
      "GitHub token: ghp_1234567890abcdefghijklmnop",
      "AWS key: AKIAIOSFODNN7EXAMPLE",
      "Auth header: Bearer mySecretTokenValue12345",
      "JWT: eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3OCJ9.signaturePart1234",
      "DB URL: postgresql+asyncpg://capsule:supersecretpass@localhost:5432/capsule",
      "DATABASE_PASSWORD=very-secret-value",
      fakePem,
    ].join("\n");

    const result = redactText(sample);
    expect(result.count).toBe(9);
    expect(result.text).toContain("[REDACTED:api_key]");
    expect(result.text).toContain("[REDACTED:google_api_key]");
    expect(result.text).toContain("[REDACTED:github_token]");
    expect(result.text).toContain("[REDACTED:aws_access_key]");
    expect(result.text).toContain("Bearer [REDACTED:bearer_token]");
    expect(result.text).toContain("[REDACTED:jwt]");
    expect(result.text).toContain("postgresql+asyncpg://capsule:[REDACTED:url_password]@localhost:5432/capsule");
    expect(result.text).toContain("DATABASE_PASSWORD=[REDACTED:env_secret]");
    expect(result.text).toContain("[REDACTED:pem_private_key]");
  });

  it("leaves normal engineering text untouched", () => {
    const clean =
      "Use PostgreSQL 17 with pgvector and FastAPI modular monolith for /api/v1.";
    const result = redactText(clean);
    expect(result.count).toBe(0);
    expect(result.text).toBe(clean);
  });
});
