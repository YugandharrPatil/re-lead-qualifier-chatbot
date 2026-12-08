import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  clearConversationHistoryMock,
  ensureLeadMock,
  handleTelegramWebhookMock,
} = vi.hoisted(() => ({
  clearConversationHistoryMock: vi.fn(),
  ensureLeadMock: vi.fn(),
  handleTelegramWebhookMock: vi.fn(),
}));

vi.mock("@/server/conversation", () => ({
  clearConversationHistory: clearConversationHistoryMock,
  ensureLead: ensureLeadMock,
}));

vi.mock("@/server/agent", () => ({
  getAgentConfig: vi.fn(),
}));

vi.mock("@/server/telegram", () => ({
  handleTelegramWebhook: handleTelegramWebhookMock,
}));

import { app } from "@/server/app";

describe("Elysia API routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("GET /api/health returns ok status and timestamp", async () => {
    const res = await app.handle(new Request("http://localhost/api/health"));
    expect(res.status).toBe(200);

    const body = (await res.json()) as { status: string; timestamp: number };
    expect(body.status).toBe("ok");
    expect(typeof body.timestamp).toBe("number");
  });

  it("POST /api/chat/clear clears conversation history for a leadId", async () => {
    clearConversationHistoryMock.mockResolvedValueOnce(undefined);

    const res = await app.handle(
      new Request("http://localhost/api/chat/clear", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ leadId: "lead_123" }),
      }),
    );

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ success: true });
    expect(clearConversationHistoryMock).toHaveBeenCalledWith("lead_123");
  });

  it("POST /api/chat/clear rejects missing leadId", async () => {
    const res = await app.handle(
      new Request("http://localhost/api/chat/clear", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({}),
      }),
    );

    expect(res.status).toBe(422);
    expect(clearConversationHistoryMock).not.toHaveBeenCalled();
  });

  it("POST /api/telegram/webhook delegates to handleTelegramWebhook", async () => {
    handleTelegramWebhookMock.mockResolvedValueOnce(
      Response.json({ ok: true }),
    );

    const res = await app.handle(
      new Request("http://localhost/api/telegram/webhook", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ update_id: 1 }),
      }),
    );

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(handleTelegramWebhookMock).toHaveBeenCalledTimes(1);
  });
});
