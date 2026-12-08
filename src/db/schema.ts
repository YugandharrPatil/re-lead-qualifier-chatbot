import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const leads = sqliteTable("leads", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  phone: text("phone"),
  email: text("email"),
  source: text("source").default("website_chat"),
  budget: text("budget"),
  timeline: text("timeline"),
  financingStatus: text("financing_status"), // cash, pre_approved, need_lender, unknown
  desiredArea: text("desired_area"),
  propertyType: text("property_type"),
  score: text("score").default("PENDING"), // HOT, WARM, COLD, PENDING
  status: text("status").default("qualifying"), // qualifying, qualified, booked
  notes: text("notes"),
  createdAt: integer("created_at").notNull(),
  updatedAt: integer("updated_at").notNull(),
});

export const showings = sqliteTable("showings", {
  id: text("id").primaryKey(),
  leadId: text("lead_id")
    .notNull()
    .references(() => leads.id),
  propertyAddress: text("property_address").notNull(),
  slotDateTime: text("slot_date_time").notNull(),
  notes: text("notes"),
  createdAt: integer("created_at").notNull(),
});

export const properties = sqliteTable("properties", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  address: text("address").notNull(),
  neighborhood: text("neighborhood").notNull(),
  price: integer("price").notNull(),
  formattedPrice: text("formatted_price").notNull(),
  bedrooms: integer("bedrooms").notNull(),
  bathrooms: integer("bathrooms").notNull(),
  sqft: integer("sqft").notNull(),
  propertyType: text("property_type").notNull(), // single_family, condo, townhouse
  description: text("description").notNull(),
  status: text("status").default("active"), // active, pending, sold
  createdAt: integer("created_at").notNull(),
});

export const messages = sqliteTable("messages", {
  id: text("id").primaryKey(),
  leadId: text("lead_id")
    .notNull()
    .references(() => leads.id),
  role: text("role").notNull(), // user, assistant, system
  content: text("content").notNull(),
  createdAt: integer("created_at").notNull(),
});

export type Lead = typeof leads.$inferSelect;
export type NewLead = typeof leads.$inferInsert;
export type Showing = typeof showings.$inferSelect;
export type NewShowing = typeof showings.$inferInsert;
export type Property = typeof properties.$inferSelect;
export type NewProperty = typeof properties.$inferInsert;
export type DbMessage = typeof messages.$inferSelect;
export type NewDbMessage = typeof messages.$inferInsert;
