import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { leads, messages, showings } from "@/db/schema";

export type DashboardLead = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  source: string | null;
  budget: string | null;
  timeline: string | null;
  financingStatus: string | null;
  desiredArea: string | null;
  propertyType: string | null;
  score: string | null;
  status: string | null;
  notes: string | null;
  updatedAt: number;
};

export type DashboardShowing = {
  id: string;
  leadId: string;
  leadName: string;
  leadEmail: string | null;
  propertyAddress: string;
  slotDateTime: string;
  notes: string | null;
  createdAt: number;
};

export type DashboardSummary = {
  leads: DashboardLead[];
  showings: DashboardShowing[];
  stats: {
    totalLeads: number;
    hotLeads: number;
    warmLeads: number;
    totalShowings: number;
  };
};

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const [leadRows, showingRows] = await Promise.all([
    db.select().from(leads).orderBy(desc(leads.updatedAt)),
    db.select().from(showings).orderBy(desc(showings.createdAt)),
  ]);

  const leadMap = new Map(leadRows.map((l) => [l.id, l]));

  const formattedShowings: DashboardShowing[] = showingRows.map((s) => {
    const lead = leadMap.get(s.leadId);
    return {
      id: s.id,
      leadId: s.leadId,
      leadName: lead?.name ?? "Prospective Buyer",
      leadEmail: lead?.email ?? null,
      propertyAddress: s.propertyAddress,
      slotDateTime: s.slotDateTime,
      notes: s.notes,
      createdAt: s.createdAt,
    };
  });

  return {
    leads: leadRows,
    showings: formattedShowings,
    stats: {
      totalLeads: leadRows.length,
      hotLeads: leadRows.filter((l) => l.score === "HOT").length,
      warmLeads: leadRows.filter((l) => l.score === "WARM").length,
      totalShowings: formattedShowings.length,
    },
  };
}

export async function getLeadTranscript(leadId: string) {
  return db
    .select()
    .from(messages)
    .where(eq(messages.leadId, leadId))
    .orderBy(asc(messages.createdAt));
}
