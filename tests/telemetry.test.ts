import { afterEach, describe, expect, it, vi } from "vitest";

describe("telemetry configuration", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.resetModules();
  });

  it("returns false and empty integrations when Langfuse keys are missing", async () => {
    delete process.env.LANGFUSE_SECRET_KEY;
    delete process.env.LANGFUSE_PUBLIC_KEY;

    const { isLangfuseConfigured, getTelemetryIntegrations } = await import(
      "@/lib/telemetry"
    );

    expect(isLangfuseConfigured()).toBe(false);
    expect(getTelemetryIntegrations()).toEqual([]);
  });

  it("returns true and one LegacyOpenTelemetry integration when Langfuse keys are set", async () => {
    process.env.LANGFUSE_SECRET_KEY = "sk-lf-test";
    process.env.LANGFUSE_PUBLIC_KEY = "pk-lf-test";
    process.env.LANGFUSE_BASEURL = "http://localhost:3001";

    const { isLangfuseConfigured, getTelemetryIntegrations } = await import(
      "@/lib/telemetry"
    );

    expect(isLangfuseConfigured()).toBe(true);
    expect(getTelemetryIntegrations()).toHaveLength(1);
  });
});
