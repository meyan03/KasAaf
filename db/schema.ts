import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";

export const waitlistEntries = sqliteTable("waitlist_entries", {
  id: text("id").primaryKey(),
  segment: text("segment", { enum: ["voyageur", "hote"] }).notNull(),
  email: text("email").notNull(),
  city: text("city").notNull(),
  propertyType: text("property_type"),
  consentVersion: text("consent_version").notNull(),
  createdAt: integer("created_at").notNull(),
  deleteHash: text("delete_hash").notNull(),
}, (table) => [index("idx_waitlist_entries_created_at").on(table.createdAt)]);

export const waitlistLimits = sqliteTable("waitlist_limits", {
  bucket: integer("bucket").primaryKey(), count: integer("count").notNull(),
});

// Compteurs de protection uniquement : aucun contenu de conversation.
export const assistantLimits = sqliteTable('assistant_limits', {
  bucket: text('bucket').primaryKey(),
  count: integer('count').notNull(),
  expiresAt: integer('expires_at').notNull(),
}, (table) => [index('idx_assistant_limits_expiry').on(table.expiresAt)]);
