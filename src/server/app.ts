import crypto from "node:crypto";
import { convertToModelMessages, streamText } from "ai";
import { Elysia } from "elysia";
import { z } from "zod";
import { getAgentConfig } from "./agent";
import { clearConversationHistory, ensureLead } from "./conversation";
import { getLeadTranscript } from "./dashboard";
import { handleTelegramWebhook } from "./telegram";

export const app = new Elysia({ prefix: "/api" })
  .get("/health", () => ({ status: "ok", timestamp: Date.now() }))

  .post(
    "/chat",
    async ({ body }) => {
      const { messages, leadId } = body;
      const currentLeadId = leadId || `lead_${crypto.randomUUID()}`;

      // Ensure lead record exists
      await ensureLead({
        leadId: currentLeadId,
        source: "website",
      });

      // Convert UI messages to model messages
      const modelMessages = Array.isArray(messages)
        ? await convertToModelMessages(messages)
        : [];

      const agentConfig = getAgentConfig(currentLeadId);
      const result = streamText({
        ...agentConfig,
        messages: modelMessages,
      });

      return result.toUIMessageStreamResponse();
    },
    {
      body: z.object({
        messages: z.array(z.any()),
        leadId: z.string().optional(),
      }),
    },
  )

  .post(
    "/chat/clear",
    async ({ body }) => {
      const { leadId } = body;
      if (leadId) {
        await clearConversationHistory(leadId);
      }
      return { success: true };
    },
    {
      body: z.object({
        leadId: z.string(),
      }),
    },
  )

  .get("/dashboard/leads/:id/messages", async ({ params }) => {
    const transcript = await getLeadTranscript(params.id);
    return { messages: transcript };
  })

  .post("/telegram/webhook", async ({ request }) => {
    return handleTelegramWebhook(request);
  });

export type App = typeof app;
