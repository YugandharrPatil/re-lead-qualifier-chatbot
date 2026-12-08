import "dotenv/config";
import { generateText } from "ai";
import {
  flushTelemetry,
  getTelemetryIntegrations,
  initTelemetry,
} from "../src/lib/telemetry";
import {
  AGENT_MODEL,
  AGENT_STOP_CONDITION,
  AGENT_SYSTEM_PROMPT,
} from "../src/server/agent";
import { createAssistantTools } from "../src/server/tools";

initTelemetry();

export default class LeadQualifierProvider {
  id() {
    return "re-lead-qualifier-agent";
  }

  async callApi(prompt: string) {
    let parsedMessages:
      | Array<{ role: "user" | "assistant" | "system"; content: string }>
      | undefined;

    if (prompt.trimStart().startsWith("[")) {
      try {
        const parsed = JSON.parse(prompt);
        if (Array.isArray(parsed)) {
          parsedMessages = parsed;
        }
      } catch {
        // Not a JSON message array; fall back to single-turn prompt string
      }
    }

    const result = await generateText({
      model: AGENT_MODEL,
      system: AGENT_SYSTEM_PROMPT,
      tools: createAssistantTools("eval-lead-id", { mock: true }),
      stopWhen: AGENT_STOP_CONDITION,
      experimental_telemetry: {
        isEnabled: true,
        functionId: "promptfoo-eval",
        integrations: getTelemetryIntegrations(),
      },
      ...(parsedMessages ? { messages: parsedMessages } : { prompt }),
    });

    await flushTelemetry();

    const toolCalls = result.steps.flatMap((step) =>
      step.toolCalls.map((tc) => ({
        toolName: tc.toolName,
        input: tc.input,
      })),
    );

    return {
      output: result.text,
      metadata: {
        toolCalls,
      },
    };
  }
}
