import { describe, expect, it } from "vitest";
import exampleFixture from "../../contracts/capsule_version.example.json";
import nullsFixture from "../../contracts/capsule_version.nulls.json";
import { createSeedVersions } from "@/data/capsule";
import { SEED_PROJECTS } from "@/data/projects";
import { CapsuleVersionSchema } from "@/types/capsule";

describe("contract fixtures", () => {
  it("validates capsule_version.example.json strictly", () => {
    const parsed = CapsuleVersionSchema.parse(exampleFixture);
    expect(parsed.version).toBe(1);
    expect(parsed.payload_json.capsule_version).toBe("1.0");
  });

  it("validates capsule_version.nulls.json with all nullable fields null", () => {
    const parsed = CapsuleVersionSchema.parse(nullsFixture);
    expect(parsed.payload_json.memory[0]?.rationale).toBeNull();
    expect(parsed.payload_json.memory[0]?.source).toBeNull();
  });

  it("validates seed capsule versions against CapsuleVersionSchema", () => {
    const versions = createSeedVersions(SEED_PROJECTS);
    expect(versions.length).toBeGreaterThanOrEqual(2);
    for (const ver of versions) {
      expect(() => CapsuleVersionSchema.parse(ver)).not.toThrow();
    }
  });
});
