import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  tagline: text("tagline").notNull().default(""),
  description: text("description").notNull().default(""),
  image: text("image").notNull().default(""),
  moqQty: integer("moq_qty").notNull().default(1),
  moqLabel: text("moq_label").notNull().default("min 1 pc"),
  sort: integer("sort").notNull().default(0),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const varieties = pgTable("varieties", {
  id: serial("id").primaryKey(),
  categoryId: integer("category_id").notNull(),
  slug: text("slug").notNull(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  categoryId: integer("category_id").notNull(),
  varietyId: integer("variety_id").notNull(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  basePrice: integer("base_price").notNull().default(0),
  mrp: integer("mrp").notNull().default(0),
  moq: integer("moq").notNull().default(1),
  unitLabel: text("unit_label").notNull().default("pcs"),
  colors: jsonb("colors").$type<string[]>().notNull().default([]),
  sizes: jsonb("sizes").$type<string[]>().notNull().default([]),
  specs: jsonb("specs").$type<Record<string, string>>().notNull().default({}),
  images: jsonb("images").$type<string[]>().notNull().default([]),
  badge: text("badge").notNull().default(""),
  rating: integer("rating").notNull().default(48),
  reviewsCount: integer("reviews_count").notNull().default(120),
  active: boolean("active").notNull().default(true),
  featured: boolean("featured").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  phone: text("phone").notNull().unique(),
  name: text("name").notNull().default(""),
  verified: boolean("verified").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const otps = pgTable("otps", {
  id: serial("id").primaryKey(),
  phone: text("phone").notNull(),
  code: text("code").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  attempts: integer("attempts").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const sessions = pgTable("sessions", {
  token: text("token").primaryKey(),
  userId: integer("user_id").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const customizations = pgTable("customizations", {
  id: serial("id").primaryKey(),
  userId: integer("user_id"),
  productId: integer("product_id").notNull(),
  designJson: jsonb("design_json").$type<Record<string, unknown>>().notNull().default({}),
  previewText: text("preview_text").notNull().default(""),
  color: text("color").notNull().default(""),
  size: text("size").notNull().default(""),
  qty: integer("qty").notNull().default(1),
  imageUrl: text("image_url").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow(),
});

export const orders = pgTable("orders", {
  id: serial("id").primaryKey(),
  orderNumber: text("order_number").notNull().unique(),
  userId: integer("user_id"),
  phone: text("phone").notNull(),
  name: text("name").notNull().default(""),
  address: jsonb("address").$type<Record<string, string>>().notNull().default({}),
  items: jsonb("items").$type<
    Array<{
      productId: number;
      name: string;
      image?: string;
      color?: string;
      size?: string;
      qty: number;
      unitPrice: number;
      total: number;
      customizationId?: number | null;
      previewText?: string;
      unitLabel?: string;
    }>
  >()
    .notNull()
    .default([]),
  subtotal: integer("subtotal").notNull().default(0),
  shipping: integer("shipping").notNull().default(0),
  total: integer("total").notNull().default(0),
  status: text("status").notNull().default("placed"),
  paymentStatus: text("payment_status").notNull().default("pending"),
  paymentId: text("payment_id").notNull().default(""),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const siteSettings = pgTable("site_settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").$type<unknown>().notNull(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type Category = typeof categories.$inferSelect;
export type Variety = typeof varieties.$inferSelect;
export type Product = typeof products.$inferSelect;
export type OrderRow = typeof orders.$inferSelect;
