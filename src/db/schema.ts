import { randomUUIDv7 } from "bun";
import { pgTable } from "drizzle-orm/pg-core";

export const users = pgTable("users", (t) => ({
  id: t
    .text()
    .$default(() => randomUUIDv7())
    .primaryKey(),
  name: t.text().notNull(),
  email: t.text().unique().notNull(),
  password: t.text().notNull(),
}));

export const notes = pgTable("notes", (t) => ({
  id: t
    .text()
    .$default(() => randomUUIDv7())
    .primaryKey(),
  userId: t
    .text()
    .references(() => users.id)
    .notNull(),
  title: t.text().notNull(),
  content: t.text().notNull(),
  createdAt: t.timestamp({ withTimezone: true }).defaultNow(),
  updatedAt: t
    .timestamp({ withTimezone: true })
    .defaultNow()
    .$onUpdate(() => new Date()),
}));
