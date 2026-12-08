import { generateText } from "ai";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { messages as dbMessages, leads } from "@/db/schema";
import { getAgentConfig } from "./agent";

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface EnsureLeadOptions {
  leadId: string;
  source: "telegram" | "website";
  name?: string;
}

/**
 * Ensure lead record exists in DB
 */
export async function ensureLead({ leadId, source, name }: EnsureLeadOptions) {
  const existing = await db
    .select()
    .from(leads)
    .where(eq(leads.id, leadId))
    .get();

  if (!existing) {
    await db.insert(leads).values({
      id: leadId,
      name:
        name || (source === "telegram" ? "Telegram User" : "Website Visitor"),
      source,
      score: "PENDING",
      status: "qualifying",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  }
  return existing;
}

/**
 * Fetch the most recent N messages in chronological order
 */
export async function getRecentConversationHistory(
  leadId: string,
  limitCount = 10,
): Promise<ChatMessage[]> {
  const recent = await db
    .select()
    .from(dbMessages)
    .where(eq(dbMessages.leadId, leadId))
    .orderBy(desc(dbMessages.createdAt))
    .limit(limitCount);

  // Reverse so they are passed to the model from oldest to newest
  return recent.reverse().map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));
}

/**
 * Persist a message to the database
 */
export async function saveMessage(
  leadId: string,
  role: "user" | "assistant",
  content: string,
) {
  await db.insert(dbMessages).values({
    id: `msg_${crypto.randomUUID()}`,
    leadId,
    role,
    content,
    createdAt: Date.now(),
  });
}

/**
 * Clear all messages for a lead (e.g. for /clear or Reset Chat)
 */
export async function clearConversationHistory(leadId: string) {
  await db.delete(dbMessages).where(eq(dbMessages.leadId, leadId));
}

/**
 * Unified generation execution for standalone chat adapters (Telegram, SMS, WhatsApp, etc.)
 */
export async function processAdapterMessage({
  leadId,
  userMessage,
  source = "telegram",
  senderName,
}: {
  leadId: string;
  userMessage: string;
  source?: "telegram" | "website";
  senderName?: string;
}): Promise<string> {
  // 1. Ensure lead exists
  await ensureLead({ leadId, source, name: senderName });

  // 2. Save incoming user message
  await saveMessage(leadId, "user", userMessage);

  // 3. Fetch latest conversation history (last 10 messages)
  const history = await getRecentConversationHistory(leadId, 10);

  // 4. Generate AI response with unified agent configuration
  const config = getAgentConfig(leadId);
  const response = await generateText({
    ...config,
    messages: history,
  });

  const replyText =
    response.text?.trim() ||
    "I received your message! How can I assist with your home search or scheduling today?";

  // 5. Save assistant reply
  await saveMessage(leadId, "assistant", replyText);

  return replyText;
}
