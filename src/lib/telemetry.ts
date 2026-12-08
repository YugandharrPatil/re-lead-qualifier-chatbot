import { LegacyOpenTelemetry } from "@ai-sdk/otel";
import { NodeSDK } from "@opentelemetry/sdk-node";
import {
  BasicTracerProvider,
  SimpleSpanProcessor,
} from "@opentelemetry/sdk-trace-base";
import type { Telemetry } from "ai";
import { LangfuseExporter } from "langfuse-vercel";

let sdk: NodeSDK | null = null;
let exporter: LangfuseExporter | null = null;
let spanProcessor: SimpleSpanProcessor | null = null;
let tracerProvider: BasicTracerProvider | null = null;

export function isLangfuseConfigured(): boolean {
  return Boolean(
    process.env.LANGFUSE_SECRET_KEY && process.env.LANGFUSE_PUBLIC_KEY,
  );
}

/**
 * Initializes OpenTelemetry with LangfuseExporter once per process.
 * No-ops if LANGFUSE_SECRET_KEY or LANGFUSE_PUBLIC_KEY are not set.
 */
export function initTelemetry(): void {
  if (sdk || !isLangfuseConfigured()) {
    return;
  }

  exporter = new LangfuseExporter({
    secretKey: process.env.LANGFUSE_SECRET_KEY,
    publicKey: process.env.LANGFUSE_PUBLIC_KEY,
    baseUrl: process.env.LANGFUSE_BASEURL ?? "http://localhost:3001",
  });

  spanProcessor = new SimpleSpanProcessor(exporter);

  tracerProvider = new BasicTracerProvider({
    spanProcessors: [spanProcessor],
  });

  sdk = new NodeSDK({
    spanProcessors: [spanProcessor],
  });

  sdk.start();
}

/**
 * Returns an isolated Tracer backed by LangfuseExporter, bypassing any
 * global TracerProvider registered by host tools (e.g. Promptfoo).
 */
export function getTelemetryTracer() {
  initTelemetry();
  return tracerProvider?.getTracer("ai");
}

/**
 * Returns the AI SDK v7 telemetry integrations array if Langfuse is configured.
 */
export function getTelemetryIntegrations(): Telemetry[] {
  const tracer = getTelemetryTracer();
  return tracer
    ? ([new LegacyOpenTelemetry({ tracer })] as unknown as Telemetry[])
    : [];
}

/**
 * Flushes pending spans to Langfuse (useful for short-lived CLI/eval scripts).
 */
export async function flushTelemetry(): Promise<void> {
  if (spanProcessor) {
    await spanProcessor.forceFlush();
  }
  if (exporter) {
    await exporter.forceFlush();
  }
}
