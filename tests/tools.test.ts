import { beforeEach, describe, expect, it, vi } from "vitest";

const { createCalBookingMock, dbGetMock, dbInsertMock } = vi.hoisted(() => ({
  createCalBookingMock: vi.fn(),
  dbGetMock: vi.fn(),
  dbInsertMock: vi.fn(),
}));

vi.mock("@/db", () => ({
  db: {
    select: () => ({
      from: () => ({
        where: () => ({
          get: dbGetMock,
        }),
      }),
    }),
    insert: () => ({
      values: dbInsertMock,
    }),
  },
}));

vi.mock("@/lib/cal", () => ({
  createCalBooking: createCalBookingMock,
  getCalAvailableSlots: vi.fn(),
}));

vi.mock("@/lib/telegram", () => ({
  notifyAgentOnTelegram: vi.fn(),
}));

import { createAssistantTools } from "@/server/tools";

const toolExecContext = {
  toolCallId: "test-call",
  messages: [],
  context: {},
} as never;

describe("createAssistantTools (mock mode)", () => {
  const tools = createAssistantTools("lead_test_1", { mock: true });

  it("filters properties by neighborhood, maxPrice, minBedrooms, and propertyType", async () => {
    const res = await tools.getAvailableProperties.execute?.(
      {
        neighborhood: "Barton Hills",
        maxPrice: 700000,
        minBedrooms: 3,
        propertyType: "single_family",
      },
      toolExecContext,
    );

    expect(res).toMatchObject({
      totalReturned: 1,
      properties: [
        expect.objectContaining({
          id: "prop_1",
          neighborhood: "Barton Hills",
          price: "$685,000",
        }),
      ],
    });
  });

  it("falls back to all mock properties when no filter matches", async () => {
    const res = (await tools.getAvailableProperties.execute?.(
      {
        neighborhood: "Nonexistent Neighborhood",
      },
      toolExecContext,
    )) as { totalReturned: number; properties: unknown[] };

    expect(res.totalReturned).toBe(3);
    expect(res.properties).toHaveLength(3);
  });

  it("returns available showing slots with isoTime and display", async () => {
    const res = (await tools.getAvailableShowingSlots.execute?.(
      { propertyAddress: "1804 Barton Hills Dr, Austin, TX 78704" },
      toolExecContext,
    )) as {
      propertyAddress: string;
      availableSlots: Array<{ isoTime: string; display: string }>;
    };

    expect(res.propertyAddress).toBe("1804 Barton Hills Dr, Austin, TX 78704");
    expect(res.availableSlots.length).toBeGreaterThan(0);
    expect(res.availableSlots[0]).toHaveProperty("isoTime");
    expect(res.availableSlots[0]).toHaveProperty("display");
  });

  it("confirms a mocked showing booking", async () => {
    const res = (await tools.bookShowing.execute?.(
      {
        propertyAddress: "1804 Barton Hills Dr, Austin, TX 78704",
        slotDateTime: "2026-12-07T16:00:00.000Z",
        buyerName: "Alex Mercer",
        buyerEmail: "alex@example.com",
      },
      toolExecContext,
    )) as { success: boolean; showingId: string; confirmation: string };

    expect(res).toMatchObject({
      success: true,
      showingId: "showing_mock_123",
    });
    expect(res.confirmation).toContain("1804 Barton Hills Dr");
  });

  it("records lead qualification updates in mock mode", async () => {
    const res = await tools.updateLeadQualification.execute?.(
      {
        name: "Sarah",
        budget: "$650k",
        financingStatus: "pre_approved",
        timeline: "30 days",
        desiredArea: "East Austin",
        score: "HOT",
      },
      toolExecContext,
    );

    expect(res).toEqual({
      success: true,
      message: "Lead details updated. Score: HOT",
    });
  });
});

describe("bookShowing (live validation & Cal.com error handling)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects booking when no buyer email is provided or stored", async () => {
    dbGetMock.mockResolvedValueOnce({ id: "lead_1", name: "Alex", email: null });
    const tools = createAssistantTools("lead_1");

    const res = (await tools.bookShowing.execute?.(
      {
        propertyAddress: "1804 Barton Hills Dr",
        slotDateTime: "2026-12-10T16:00:00.000Z",
        buyerName: "Alex",
        buyerEmail: "",
      },
      toolExecContext,
    )) as { success: boolean; error?: string };

    expect(res.success).toBe(false);
    expect(res.error).toContain("email");
    expect(createCalBookingMock).not.toHaveBeenCalled();
    expect(dbInsertMock).not.toHaveBeenCalled();
  });

  it("returns an error and does not save showing when Cal.com rejects email domain", async () => {
    dbGetMock.mockResolvedValueOnce({ id: "lead_1", name: "Alex", email: null });
    createCalBookingMock.mockRejectedValueOnce(
      new Error('Cal.com booking creation failed: {"message":"email_domain_cannot_receive_mail"}'),
    );
    const tools = createAssistantTools("lead_1");

    const res = (await tools.bookShowing.execute?.(
      {
        propertyAddress: "1804 Barton Hills Dr",
        slotDateTime: "2026-12-10T16:00:00.000Z",
        buyerName: "Alex",
        buyerEmail: "alex@example.com",
      },
      toolExecContext,
    )) as { success: boolean; error?: string };

    expect(res.success).toBe(false);
    expect(res.error).toContain("cannot receive mail");
    expect(dbInsertMock).not.toHaveBeenCalled();
  });
});
