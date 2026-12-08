import { env } from "@/env";

const TELEGRAM_API = `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}`;

export interface TelegramSendMessageOptions {
  chatId: string | number;
  text: string;
  parseMode?: "HTML" | "MarkdownV2" | "Markdown";
}

/**
 * Send a message via Telegram Bot API
 */
export async function sendTelegramMessage({
  chatId,
  text,
  parseMode = "HTML",
}: TelegramSendMessageOptions) {
  const res = await fetch(`${TELEGRAM_API}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: parseMode,
    }),
  });

  const data = await res.json();
  if (!res.ok) {
    console.error("Telegram send message error:", data);
  }
  return data;
}

/**
 * Notify the agent on Telegram about hot leads or showing bookings
 */
export async function notifyAgentOnTelegram(text: string) {
  return sendTelegramMessage({
    chatId: env.TELEGRAM_CHAT_ID,
    text,
    parseMode: "HTML",
  });
}
