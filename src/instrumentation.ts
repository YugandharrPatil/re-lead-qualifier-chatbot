import { initTelemetry } from "@/lib/telemetry";

export function register(): void {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    initTelemetry();
  }
}
