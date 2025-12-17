import {
  pgTable,
  text,
  uuid,
  integer,
  decimal,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

/* ================= USERS ================= */

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

/* ================= CUSTOMERS ================= */

export const customers = pgTable("customers", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  address: text("address"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/* ================= ORDERS ================= */

export const orders = pgTable("orders", {
  id: uuid("id").defaultRandom().primaryKey(),
  customerId: uuid("customer_id")
    .references(() => customers.id)
    .notNull(),
  customerName: text("customer_name").notNull(),
  product: text("product").notNull(),
  quantity: integer("quantity").notNull(),
  unitPrice: decimal("unit_price", { precision: 10, scale: 2 }).notNull(),
  totalAmount: decimal("total_amount", { precision: 10, scale: 2 }).notNull(),
  status: text("status").notNull().default("pending"),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/* ================= DASHBOARD LAYOUTS ================= */

export const dashboardLayouts = pgTable("dashboard_layouts", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull().default("Default Dashboard"),
  layout: jsonb("layout").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

/* ================= WIDGETS ================= */

export const widgets = pgTable("widgets", {
  id: uuid("id").defaultRandom().primaryKey(),
  dashboardId: uuid("dashboard_id")
    .references(() => dashboardLayouts.id)
    .notNull(),
  type: text("type").notNull(),
  config: jsonb("config").notNull(),
  position: jsonb("position").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

/* ================= ZOD SCHEMAS ================= */

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertCustomerSchema = createInsertSchema(customers).omit({
  id: true,
  createdAt: true,
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
});

export const insertDashboardLayoutSchema = createInsertSchema(
  dashboardLayouts
).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertWidgetSchema = createInsertSchema(widgets).omit({
  id: true,
  createdAt: true,
});

/* ================= TYPES ================= */

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type Customer = typeof customers.$inferSelect;

export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type Order = typeof orders.$inferSelect;

export type InsertDashboardLayout = z.infer<
  typeof insertDashboardLayoutSchema
>;
export type DashboardLayout = typeof dashboardLayouts.$inferSelect;

export type InsertWidget = z.infer<typeof insertWidgetSchema>;
export type Widget = typeof widgets.$inferSelect;
