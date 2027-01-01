import {
  pgTable,
  pgEnum,
  uuid,
  varchar,
  text,
  integer,
  boolean,
  date,
  timestamp,
  jsonb,
  index,
  uniqueIndex
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// Shared enums
export const accountRoleEnum = pgEnum("account_role", [
  "parent", "admin", "service"
]);

export const accountStatusEnum = pgEnum("account_status", [
  "active", "suspended", "deleted"
]);

export const contentStatusEnum = pgEnum("content_status", [
  "draft", "review", "published", "archived"
]);

export const paymentStatusEnum = pgEnum("payment_status", [
  "pending", "processing", "succeeded", "failed", "cancelled", "refunded"
]);

export const subscriptionStatusEnum = pgEnum("subscription_status", [
  "pending", "active", "past_due", "cancelled", "expired"
]);

export const invoiceStatusEnum = pgEnum("invoice_status", [
  "draft", "issued", "partially_paid", "paid", "overdue", "void", "refunded"
]);

const emptyJson = sql`'{}'::jsonb`;

// Identity and families
export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  firebaseUid: varchar("firebase_uid", { length: 128 }).notNull().unique(),
  email: varchar("email", { length: 320 }).unique(),
  displayName: varchar("display_name", { length: 160 }),
  role: accountRoleEnum("role").notNull().default("parent"),
  status: accountStatusEnum("status").notNull().default("active"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
});

export const families = pgTable("families", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

export const familyMembers = pgTable("family_members", {
  id: uuid("id").defaultRandom().primaryKey(),
  familyId: uuid("family_id").notNull().references(() => families.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: varchar("role", { length: 40 }).notNull().default("parent"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [
  uniqueIndex("family_members_family_user_idx").on(table.familyId, table.userId)
]);

export const children = pgTable("children", {
  id: uuid("id").defaultRandom().primaryKey(),
  familyId: uuid("family_id").notNull().references(() => families.id, { onDelete: "cascade" }),
  displayName: varchar("display_name", { length: 120 }).notNull(),
  birthDate: date("birth_date"),
  profile: jsonb("profile").$type<Record<string, unknown>>().notNull().default(emptyJson),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [
  index("children_family_idx").on(table.familyId)
]);

export const parentalControls = pgTable("parental_controls", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: uuid("child_id").notNull().unique().references(() => children.id, { onDelete: "cascade" }),
  settings: jsonb("settings").$type<Record<string, unknown>>().notNull().default(emptyJson),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
});

// Characters, content and media
export const characters = pgTable("characters", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  description: text("description"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default(emptyJson),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

export const contentItems = pgTable("content_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: varchar("slug", { length: 160 }).notNull().unique(),
  title: varchar("title", { length: 240 }).notNull(),
  contentType: varchar("content_type", { length: 60 }).notNull(),
  status: contentStatusEnum("status").notNull().default("draft"),
  locale: varchar("locale", { length: 12 }).notNull().default("he"),
  content: jsonb("content").$type<Record<string, unknown>>().notNull().default(emptyJson),
  publishedAt: timestamp("published_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [
  index("content_status_locale_idx").on(table.status, table.locale)
]);

export const mediaAssets = pgTable("media_assets", {
  id: uuid("id").defaultRandom().primaryKey(),
  contentId: uuid("content_id").references(() => contentItems.id, { onDelete: "set null" }),
  storagePath: text("storage_path").notNull(),
  mediaType: varchar("media_type", { length: 60 }).notNull(),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default(emptyJson),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [
  index("media_content_idx").on(table.contentId)
]);

// Games and learning progress
export const games = pgTable("games", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: varchar("slug", { length: 160 }).notNull().unique(),
  title: varchar("title", { length: 240 }).notNull(),
  configuration: jsonb("configuration").$type<Record<string, unknown>>().notNull().default(emptyJson),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

export const childProgress = pgTable("child_progress", {
  id: uuid("id").defaultRandom().primaryKey(),
  childId: uuid("child_id").notNull().references(() => children.id, { onDelete: "cascade" }),
  gameId: uuid("game_id").references(() => games.id, { onDelete: "set null" }),
  contentId: uuid("content_id").references(() => contentItems.id, { onDelete: "set null" }),
  progress: jsonb("progress").$type<Record<string, unknown>>().notNull().default(emptyJson),
  score: integer("score"),
  completedAt: timestamp("completed_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [
  index("child_progress_child_idx").on(table.childId)
]);

// AI conversations
export const aiConversations = pgTable("ai_conversations", {
  id: uuid("id").defaultRandom().primaryKey(),
  familyId: uuid("family_id").notNull().references(() => families.id, { onDelete: "cascade" }),
  childId: uuid("child_id").references(() => children.id, { onDelete: "set null" }),
  parentUserId: uuid("parent_user_id").references(() => users.id, { onDelete: "set null" }),
  status: varchar("status", { length: 40 }).notNull().default("active"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default(emptyJson),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

export const aiMessages = pgTable("ai_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  conversationId: uuid("conversation_id").notNull().references(() => aiConversations.id, { onDelete: "cascade" }),
  role: varchar("role", { length: 40 }).notNull(),
  content: text("content").notNull(),
  safetyMetadata: jsonb("safety_metadata").$type<Record<string, unknown>>().notNull().default(emptyJson),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [
  index("ai_messages_conversation_idx").on(table.conversationId, table.createdAt)
]);

// Plans and subscriptions
export const subscriptionPlans = pgTable("subscription_plans", {
  id: uuid("id").defaultRandom().primaryKey(),
  code: varchar("code", { length: 80 }).notNull().unique(),
  name: varchar("name", { length: 160 }).notNull(),
  interval: varchar("interval", { length: 20 }).notNull(),
  priceMinor: integer("price_minor").notNull(),
  currency: varchar("currency", { length: 3 }).notNull(),
  features: jsonb("features").$type<Record<string, unknown>>().notNull().default(emptyJson),
  isAvailable: boolean("is_available").notNull().default(true)
});

export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").defaultRandom().primaryKey(),
  familyId: uuid("family_id").notNull().references(() => families.id),
  planId: uuid("plan_id").notNull().references(() => subscriptionPlans.id),
  status: subscriptionStatusEnum("status").notNull().default("pending"),
  currentPeriodStart: timestamp("current_period_start", { withTimezone: true }),
  currentPeriodEnd: timestamp("current_period_end", { withTimezone: true }),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").notNull().default(false),
  providerSubscriptionId: varchar("provider_subscription_id", { length: 200 }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [
  index("subscriptions_family_idx").on(table.familyId),
  index("subscriptions_status_idx").on(table.status)
]);

// Payments, invoices and refunds
export const payments = pgTable("payments", {
  id: uuid("id").defaultRandom().primaryKey(),
  familyId: uuid("family_id").notNull().references(() => families.id),
  subscriptionId: uuid("subscription_id").references(() => subscriptions.id, { onDelete: "set null" }),
  provider: varchar("provider", { length: 80 }).notNull(),
  providerPaymentId: varchar("provider_payment_id", { length: 200 }),
  idempotencyKey: varchar("idempotency_key", { length: 200 }).notNull().unique(),
  amountMinor: integer("amount_minor").notNull(),
  currency: varchar("currency", { length: 3 }).notNull(),
  status: paymentStatusEnum("status").notNull().default("pending"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default(emptyJson),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [
  index("payments_family_idx").on(table.familyId)
]);

export const invoices = pgTable("invoices", {
  id: uuid("id").defaultRandom().primaryKey(),
  familyId: uuid("family_id").notNull().references(() => families.id),
  subscriptionId: uuid("subscription_id").references(() => subscriptions.id, { onDelete: "set null" }),
  invoiceNumber: varchar("invoice_number", { length: 100 }).notNull().unique(),
  currency: varchar("currency", { length: 3 }).notNull(),
  subtotalMinor: integer("subtotal_minor").notNull(),
  taxMinor: integer("tax_minor").notNull().default(0),
  totalMinor: integer("total_minor").notNull(),
  status: invoiceStatusEnum("status").notNull().default("draft"),
  dueAt: timestamp("due_at", { withTimezone: true }),
  paidAt: timestamp("paid_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

export const invoiceLines = pgTable("invoice_lines", {
  id: uuid("id").defaultRandom().primaryKey(),
  invoiceId: uuid("invoice_id").notNull().references(() => invoices.id, { onDelete: "cascade" }),
  description: varchar("description", { length: 500 }).notNull(),
  quantity: integer("quantity").notNull(),
  unitAmountMinor: integer("unit_amount_minor").notNull(),
  totalAmountMinor: integer("total_amount_minor").notNull()
});

export const refunds = pgTable("refunds", {
  id: uuid("id").defaultRandom().primaryKey(),
  paymentId: uuid("payment_id").notNull().references(() => payments.id),
  providerRefundId: varchar("provider_refund_id", { length: 200 }),
  idempotencyKey: varchar("idempotency_key", { length: 200 }).notNull().unique(),
  amountMinor: integer("amount_minor").notNull(),
  reason: text("reason"),
  status: varchar("status", { length: 40 }).notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

// Notifications and audit
export const notifications = pgTable("notifications", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
  childId: uuid("child_id").references(() => children.id, { onDelete: "cascade" }),
  type: varchar("type", { length: 80 }).notNull(),
  title: varchar("title", { length: 240 }).notNull(),
  body: text("body").notNull(),
  readAt: timestamp("read_at", { withTimezone: true }),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default(emptyJson),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
});

export const auditEvents = pgTable("audit_events", {
  id: uuid("id").defaultRandom().primaryKey(),
  actorUserId: uuid("actor_user_id").references(() => users.id, { onDelete: "set null" }),
  action: varchar("action", { length: 120 }).notNull(),
  resourceType: varchar("resource_type", { length: 100 }).notNull(),
  resourceId: varchar("resource_id", { length: 200 }),
  metadata: jsonb("metadata").$type<Record<string, unknown>>().notNull().default(emptyJson),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow()
}, (table) => [
  index("audit_events_resource_idx").on(table.resourceType, table.resourceId),
  index("audit_events_created_idx").on(table.createdAt)
]);

export const schema = {
  users,
  families,
  familyMembers,
  children,
  parentalControls,
  characters,
  contentItems,
  mediaAssets,
  games,
  childProgress,
  aiConversations,
  aiMessages,
  subscriptionPlans,
  subscriptions,
  payments,
  invoices,
  invoiceLines,
  refunds,
  notifications,
  auditEvents
};
