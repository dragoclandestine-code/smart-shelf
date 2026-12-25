import { sqliteTable, text, integer, primaryKey } from "drizzle-orm/sqlite-core";
export const products = sqliteTable("products", {
  id: text("id").primaryKey(), name: text("name").notNull(), category: text("category").notNull(),
  barcode: text("barcode").notNull().unique(), price: integer("price").notNull(),
  grams: integer("grams").notNull(), initialQuantity: integer("initial_quantity").notNull(),
  capacity: integer("capacity").notNull(), shelf: text("shelf").notNull()
});
export const events = sqliteTable("events", {
  session: text("session").notNull(), seq: integer("seq").notNull(), action: text("action").notNull(),
  productId: text("product_id").references(() => products.id), timestamp: integer("timestamp").notNull(),
}, t => [primaryKey({columns:[t.session,t.seq]})]);
