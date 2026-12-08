import { Bot, webhookCallback } from "grammy";
import { env } from "@/env";
import {
  clearConversationHistory,
  ensureLead,
  processAdapterMessage,
} from "./conversation";

export const telegramBot = new Bot(env.TELEGRAM_BOT_TOKEN);

// /start command handler
telegramBot.command("start", async (ctx) => {
  const chatId = ctx.chat.id;
  const leadId = `tg_${chatId}`;
  const senderName =
    [ctx.from?.first_name, ctx.from?.last_name].filter(Boolean).join(" ") ||
    ctx.from?.username ||
    "Telegram User";

  await ensureLead({ leadId, source: "telegram", name: senderName });

  await ctx.reply(
    `👋 Hello ${senderName}! Welcome to Premier Realty Group.\n\n` +
      `I'm Taylor, your Austin real estate specialist. I'm here to help you explore local properties, answer questions about neighborhoods or pricing, and book private property tours.\n\n` +
      `How can I assist your home search today?`,
  );
});

// /clear or /reset command handler to give the user a fresh slate
telegramBot.command(["clear", "reset"], async (ctx) => {
  const chatId = ctx.chat.id;
  const leadId = `tg_${chatId}`;
  await clearConversationHistory(leadId);
  await ctx.reply(
    "🧹 Conversation history cleared! Feel free to start a fresh search or ask about available listings.",
  );
});

// Regular incoming text message handler
telegramBot.on("message:text", async (ctx) => {
  const chatId = ctx.chat.id;
  const userText = ctx.message.text.trim();
  const leadId = `tg_${chatId}`;
  const senderName =
    [ctx.from?.first_name, ctx.from?.last_name].filter(Boolean).join(" ") ||
    ctx.from?.username ||
    "Telegram User";

  // Show Telegram's native typing indicator
  await ctx.replyWithChatAction("typing").catch(() => {});

  try {
    const replyText = await processAdapterMessage({
      leadId,
      userMessage: userText,
      source: "telegram",
      senderName,
    });

    // Send reply via grammY with fallback if markdown contains unmatched symbols
    await ctx.reply(replyText, { parse_mode: "Markdown" }).catch(async () => {
      await ctx.reply(replyText);
    });
  } catch (err) {
    console.error("Telegram bot processing error:", err);
    await ctx.reply(
      "I'm sorry, I ran into a brief hiccup while processing that. Please ask again or let me know what home you'd like to check out!",
    );
  }
});

let botInitialized = false;

// grammY Webhook callback adapter for standard Request/Response
const stdCallback = webhookCallback(telegramBot, "std/http", {
  timeoutMilliseconds: 60000,
});

export async function handleTelegramWebhook(
  request: Request,
): Promise<Response> {
  if (!botInitialized) {
    await telegramBot.init();
    botInitialized = true;
  }
  return stdCallback(request);
}
