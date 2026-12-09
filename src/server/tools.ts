import crypto from "node:crypto";
import { tool } from "ai";
import { and, eq, gte, like, lte, or } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { leads, properties, showings } from "@/db/schema";
import { createCalBooking, getCalAvailableSlots } from "@/lib/cal";
import { notifyAgentOnTelegram } from "@/lib/telegram";
import { MOCK_PROPERTIES, MOCK_SLOTS } from "./tool-mocks";

export type AssistantToolsOptions = {
  mock?: boolean;
};

export function createAssistantTools(
  leadId: string,
  options?: AssistantToolsOptions,
) {
  const isMock = options?.mock ?? false;
  return {
    getAvailableProperties: tool({
      description:
        "Fetch available featured property listings for sale directly from the database with details (price, beds, baths, neighborhood, specs) to answer buyer questions or recommend matches.",
      inputSchema: z.object({
        neighborhood: z
          .string()
          .optional()
          .describe(
            "Filter by neighborhood or area keyword (e.g. Downtown, Barton Hills, East Austin)",
          ),
        maxPrice: z
          .number()
          .optional()
          .describe("Filter by maximum budget / price in USD"),
        minBedrooms: z
          .number()
          .optional()
          .describe("Filter by minimum number of bedrooms"),
        propertyType: z
          .enum(["single_family", "condo", "townhouse"])
          .optional()
          .describe("Filter by property type"),
      }),
      execute: async ({
        neighborhood,
        maxPrice,
        minBedrooms,
        propertyType,
      }) => {
        if (isMock) {
          let results = MOCK_PROPERTIES.filter((p) => {
            if (
              neighborhood &&
              !p.neighborhood
                .toLowerCase()
                .includes(neighborhood.toLowerCase()) &&
              !p.address.toLowerCase().includes(neighborhood.toLowerCase()) &&
              !p.title.toLowerCase().includes(neighborhood.toLowerCase())
            ) {
              return false;
            }
            if (maxPrice && p.price > maxPrice) return false;
            if (minBedrooms && p.bedrooms < minBedrooms) return false;
            if (propertyType && p.propertyType !== propertyType) return false;
            return true;
          });

          if (results.length === 0) {
            results = MOCK_PROPERTIES;
          }

          return {
            totalReturned: results.length,
            properties: results.map((p) => ({
              id: p.id,
              title: p.title,
              address: p.address,
              neighborhood: p.neighborhood,
              price: p.formattedPrice,
              beds: p.bedrooms,
              baths: p.bathrooms,
              sqft: p.sqft,
              type: p.propertyType,
              description: p.description,
            })),
          };
        }

        const conditions = [eq(properties.status, "active")];

        if (neighborhood) {
          const pattern = `%${neighborhood}%`;
          const filterOr = or(
            like(properties.neighborhood, pattern),
            like(properties.address, pattern),
            like(properties.title, pattern),
          );
          if (filterOr) {
            conditions.push(filterOr);
          }
        }

        if (maxPrice) {
          conditions.push(lte(properties.price, maxPrice));
        }

        if (minBedrooms) {
          conditions.push(gte(properties.bedrooms, minBedrooms));
        }

        if (propertyType) {
          conditions.push(eq(properties.propertyType, propertyType));
        }

        let results = await db
          .select()
          .from(properties)
          .where(and(...conditions))
          .limit(4);

        // Fallback: if filters were too narrow, return active properties
        if (results.length === 0) {
          results = await db
            .select()
            .from(properties)
            .where(eq(properties.status, "active"))
            .limit(4);
        }

        return {
          totalReturned: results.length,
          properties: results.map((p) => ({
            id: p.id,
            title: p.title,
            address: p.address,
            neighborhood: p.neighborhood,
            price: p.formattedPrice,
            beds: p.bedrooms,
            baths: p.bathrooms,
            sqft: p.sqft,
            type: p.propertyType,
            description: p.description,
          })),
        };
      },
    }),

    updateLeadQualification: tool({
      description:
        "Updates the qualification status, details, and score of the prospective buyer.",
      inputSchema: z.object({
        name: z
          .string()
          .optional()
          .describe("Lead's full or first name if provided"),
        phone: z
          .string()
          .optional()
          .describe("Lead's phone number if provided"),
        email: z
          .string()
          .optional()
          .describe("Lead's email address if provided"),
        budget: z
          .string()
          .optional()
          .describe("Budget range e.g. $500k - $600k"),
        timeline: z
          .string()
          .optional()
          .describe("Purchase timeline e.g. ASAP, 30 days, 3-6 months"),
        financingStatus: z
          .enum(["cash", "pre_approved", "need_lender", "unknown"])
          .optional(),
        desiredArea: z
          .string()
          .optional()
          .describe("Neighborhood, city, or zip code"),
        propertyType: z
          .string()
          .optional()
          .describe("Single family, condo, townhouse, etc."),
        score: z
          .enum(["HOT", "WARM", "COLD", "PENDING"])
          .describe("Assessed lead score"),
        notes: z
          .string()
          .optional()
          .describe("Key insights about the buyer's motivations"),
      }),
      execute: async (params) => {
        if (isMock) {
          return {
            success: true,
            message: `Lead details updated. Score: ${params.score}`,
          };
        }

        const updateData: Record<string, unknown> = {
          updatedAt: Date.now(),
        };
        if (params.name) updateData.name = params.name;
        if (params.phone) updateData.phone = params.phone;
        if (params.email) updateData.email = params.email;
        if (params.budget) updateData.budget = params.budget;
        if (params.timeline) updateData.timeline = params.timeline;
        if (params.financingStatus)
          updateData.financingStatus = params.financingStatus;
        if (params.desiredArea) updateData.desiredArea = params.desiredArea;
        if (params.propertyType) updateData.propertyType = params.propertyType;
        if (params.score) updateData.score = params.score;
        if (params.notes) updateData.notes = params.notes;

        await db.update(leads).set(updateData).where(eq(leads.id, leadId));

        if (params.score === "HOT") {
          notifyAgentOnTelegram(
            `🔥 <b>HOT LEAD QUALIFIED!</b>\n\n` +
              `<b>Name:</b> ${params.name || "Visitor"}\n` +
              `<b>Budget:</b> ${params.budget || "Not specified"}\n` +
              `<b>Timeline:</b> ${params.timeline || "Not specified"}\n` +
              `<b>Financing:</b> ${params.financingStatus || "Not specified"}\n` +
              `<b>Area:</b> ${params.desiredArea || "Not specified"}\n` +
              `<b>Phone:</b> ${params.phone || "N/A"}\n` +
              `<b>Email:</b> ${params.email || "N/A"}\n\n` +
              `<i>Lead ID: ${leadId}</i>`,
          ).catch((e) => console.warn("Telegram notification failed:", e));
        }

        return {
          success: true,
          message: `Lead details updated. Score: ${params.score}`,
        };
      },
    }),

    getAvailableShowingSlots: tool({
      description:
        "Get live available showing appointment slots directly from the agent's real-time calendar (Cal.com).",
      inputSchema: z.object({
        propertyAddress: z.string().optional().describe("Address of interest"),
      }),
      execute: async ({ propertyAddress }) => {
        const realSlots = isMock ? MOCK_SLOTS : await getCalAvailableSlots(5);
        // Take up to 6 recommended upcoming slots to keep response clean
        const slotSuggestions = realSlots.slice(0, 6);

        return {
          propertyAddress: propertyAddress || "Featured Properties",
          availableSlots: slotSuggestions.map((s) => ({
            isoTime: s.time,
            display: s.formatted,
          })),
          note: "Present 3-4 convenient slot choices naturally to the prospective buyer.",
        };
      },
    }),

    bookShowing: tool({
      description:
        "Book a real showing appointment on the agent's Cal.com calendar and record it in the database.",
      inputSchema: z.object({
        propertyAddress: z
          .string()
          .describe("Property address or area to tour"),
        slotDateTime: z
          .string()
          .describe(
            "Chosen ISO 8601 UTC timestamp or human datetime of the tour",
          ),
        buyerName: z.string().optional().describe("Buyer's full name"),
        buyerEmail: z
          .string()
          .email()
          .describe(
            "Buyer's valid email address (must be provided by the buyer before calling bookShowing)",
          ),
        buyerPhone: z.string().optional().describe("Buyer's phone number"),
        notes: z
          .string()
          .optional()
          .describe("Any special requests or instructions"),
      }),
      execute: async ({
        propertyAddress,
        slotDateTime,
        buyerName,
        buyerEmail,
        buyerPhone,
        notes,
      }) => {
        if (isMock) {
          if (!buyerEmail?.trim()) {
            return {
              success: false,
              error:
                "A valid buyer email address is required before booking. Ask the buyer for their email address first.",
            };
          }
          return {
            success: true,
            showingId: "showing_mock_123",
            calBookingId: undefined,
            confirmation: `Showing confirmed for ${propertyAddress} on ${slotDateTime}. Calendar invite dispatched!`,
          };
        }

        const showingId = `showing_${crypto.randomUUID()}`;

        // Fetch lead record to fill in buyer contact details if missing
        const currentLead = await db
          .select()
          .from(leads)
          .where(eq(leads.id, leadId))
          .get();

        const name = buyerName || currentLead?.name || "Prospective Buyer";
        const email = (buyerEmail || currentLead?.email || "").trim();
        const phone = buyerPhone || currentLead?.phone || undefined;

        if (!email) {
          return {
            success: false,
            error:
              "A valid buyer email address is required before booking. Ask the buyer for their email address first.",
          };
        }

        // Attempt live Cal.com booking if slot is valid ISO or date
        let calBookingId: string | number | undefined;
        try {
          const parsedDate = new Date(slotDateTime);
          const currentYear = new Date().getFullYear();

          // Guard against model generating an outdated year (e.g. 2023 instead of 2026)
          if (
            !Number.isNaN(parsedDate.getTime()) &&
            parsedDate.getFullYear() < currentYear
          ) {
            parsedDate.setFullYear(currentYear);
          }

          const startIso = !Number.isNaN(parsedDate.getTime())
            ? parsedDate.toISOString()
            : slotDateTime;

          const calResult = await createCalBooking({
            start: startIso,
            name,
            email,
            phoneNumber: phone,
            notes: `Showing for: ${propertyAddress}. Notes: ${notes || "None"}`,
          });
          calBookingId = calResult?.data?.id;
        } catch (calErr) {
          const message =
            calErr instanceof Error ? calErr.message : String(calErr);
          console.warn("Could not create Cal.com booking:", message);

          if (message.includes("email_domain_cannot_receive_mail")) {
            return {
              success: false,
              error:
                "That email address cannot receive mail. Ask the buyer for a valid email address before booking.",
            };
          }

          return {
            success: false,
            error:
              "Could not create the calendar booking on Cal.com. Do not confirm the booking; ask the buyer to verify their details or pick another slot.",
          };
        }

        await db.insert(showings).values({
          id: showingId,
          leadId,
          propertyAddress,
          slotDateTime,
          notes: notes
            ? `${notes} (Cal.com ID: ${calBookingId || "N/A"})`
            : calBookingId
              ? `Cal.com ID: ${calBookingId}`
              : null,
          createdAt: Date.now(),
        });

        await db
          .update(leads)
          .set({
            status: "booked",
            name: buyerName || currentLead?.name || "Prospective Buyer",
            email,
            updatedAt: Date.now(),
          })
          .where(eq(leads.id, leadId));

        notifyAgentOnTelegram(
          `📅 <b>NEW SHOWING BOOKED!</b>\n\n` +
            `<b>Property:</b> ${propertyAddress}\n` +
            `<b>Time:</b> ${slotDateTime}\n` +
            `<b>Buyer:</b> ${name}\n` +
            `<b>Email:</b> ${email}\n` +
            `<b>Phone:</b> ${phone || "N/A"}\n` +
            (calBookingId
              ? `<b>Cal.com Booking ID:</b> ${calBookingId}\n`
              : "") +
            (notes ? `<b>Notes:</b> ${notes}\n` : ""),
        ).catch((e) => console.warn("Telegram notification failed:", e));

        return {
          success: true,
          showingId,
          calBookingId,
          confirmation: `Showing confirmed for ${propertyAddress} on ${slotDateTime}. Calendar invite dispatched!`,
        };
      },
    }),
  };
}
