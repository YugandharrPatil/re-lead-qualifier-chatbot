import { env } from "@/env";

const CAL_API_BASE = "https://api.cal.com/v2";
const CAL_API_VERSION = "2024-08-13";

export interface AvailableSlot {
  time: string; // ISO 8601 UTC string (e.g. 2026-11-23T04:00:00.000Z)
  formatted: string; // Human-friendly display string
}

export interface CalBookingParams {
  start: string; // ISO 8601 string in UTC
  name: string;
  email: string;
  phoneNumber?: string;
  notes?: string;
}

/**
 * Fetch real available showing slots from Cal.com v2 API for the next N days.
 */
export async function getCalAvailableSlots(
  daysAhead = 5,
  timeZone = "UTC",
): Promise<AvailableSlot[]> {
  const now = new Date();
  const startIso = now.toISOString().split("T")[0];
  const endDate = new Date(now.getTime() + daysAhead * 24 * 60 * 60 * 1000);
  const endIso = endDate.toISOString().split("T")[0];

  const url = new URL(`${CAL_API_BASE}/slots/available`);
  url.searchParams.set("startTime", `${startIso}T00:00:00Z`);
  url.searchParams.set("endTime", `${endIso}T23:59:59Z`);
  url.searchParams.set("eventTypeId", env.CAL_EVENT_TYPE_ID.toString());
  if (timeZone) {
    url.searchParams.set("timeZone", timeZone);
  }

  const response = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${env.CAL_API_KEY}`,
      "cal-api-version": CAL_API_VERSION,
    },
    cache: "no-store",
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Cal.com getSlots error:", response.status, errorText);
    return [];
  }

  const data = (await response.json()) as {
    data?: {
      slots?: Record<string, Array<{ time: string }>>;
    };
  };

  const slotsMap = data?.data?.slots || {};
  const formattedSlots: AvailableSlot[] = [];

  for (const dateKey of Object.keys(slotsMap)) {
    const dailySlots = slotsMap[dateKey] || [];
    for (const slot of dailySlots) {
      const dateObj = new Date(slot.time);
      formattedSlots.push({
        time: slot.time,
        formatted: dateObj.toLocaleString("en-US", {
          weekday: "short",
          month: "short",
          day: "numeric",
          hour: "numeric",
          minute: "2-digit",
          timeZoneName: "short",
        }),
      });
    }
  }

  return formattedSlots;
}

/**
 * Create a live booking in Cal.com for the agent and buyer.
 */
export async function createCalBooking(params: CalBookingParams) {
  const response = await fetch(`${CAL_API_BASE}/bookings`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.CAL_API_KEY}`,
      "cal-api-version": CAL_API_VERSION,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      start: params.start,
      eventTypeId: env.CAL_EVENT_TYPE_ID,
      attendee: {
        name: params.name || "Prospective Buyer",
        email: params.email || "buyer@example.com",
        timeZone: "UTC",
        phoneNumber: params.phoneNumber || undefined,
      },
      metadata: {
        notes: params.notes || "Booked by Speed-to-Lead AI Agent",
      },
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error("Cal.com createBooking error:", response.status, errorText);
    throw new Error(`Cal.com booking creation failed: ${errorText}`);
  }

  const data = await response.json();
  return data;
}
