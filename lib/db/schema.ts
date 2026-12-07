import { bigint, boolean, index, integer, jsonb, pgEnum, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

export const entryKind = pgEnum("entry_kind", ["dikerjakan", "dibaca", "kutipan", "pendapat"]);
export const entryStatus = pgEnum("entry_status", ["draf", "terbit"]);
export const coverPattern = pgEnum("cover_pattern", ["matahari", "lengkung", "garis", "terbit", "titik", "blok", "cincin"]);

/** `url` is the live site or demo, `repo` the source code. Both optional; older rows have neither. */
export type ProjectFacts = { name: string; year: string; role: string; stack: string; url?: string; repo?: string };

export const entries = pgTable(
  "entries",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    kind: entryKind("kind").notNull(),
    status: entryStatus("status").notNull().default("draf"),
    date: text("date"),
    color: text("color").notNull(),
    cover: coverPattern("cover").notNull(),
    coverImage: text("cover_image"),
    excerpt: text("excerpt").notNull().default(""),
    body: text("body").notNull().default(""),
    desk: integer("desk"),
    source: text("source"),
    project: jsonb("project").$type<ProjectFacts | null>(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("entries_slug_key").on(t.slug), index("entries_status_date_idx").on(t.status, t.date)],
);

export type SiteLink = { label: string; href: string };
export type Influence = { kind: string; title: string; color: string; cover: string; slug?: string };

/** One row, id = "site". */
export const siteSettings = pgTable("site_settings", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  role: text("role").notNull(),
  city: text("city").notNull(),
  focus: text("focus").notNull(),
  intro: text("intro").notNull(),
  email: text("email").notNull().default(""),
  portraitColor: text("portrait_color").notNull(),
  portraitImage: text("portrait_image"),
  links: jsonb("links").$type<SiteLink[]>().notNull().default([]),
  influences: jsonb("influences").$type<Influence[]>().notNull().default([]),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Coretan: short notes and quotes that live on the board, not the shelf. No page of their own. */
export const notes = pgTable(
  "notes",
  {
    id: text("id").primaryKey(),
    body: text("body").notNull(),
    /** Who said it, when the note is a quote. */
    source: text("source"),
    color: text("color").notNull(),
    status: entryStatus("status").notNull().default("terbit"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("notes_status_created_idx").on(t.status, t.createdAt)],
);

export const media = pgTable("media", {
  id: text("id").primaryKey(),
  key: text("key").notNull(),
  url: text("url").notNull(),
  alt: text("alt").notNull().default(""),
  contentType: text("content_type").notNull(),
  size: integer("size").notNull(),
  width: integer("width"),
  height: integer("height"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* Better Auth tables (core schema + database rate limiting). */
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const session = pgTable(
  "session",
  {
    id: text("id").primaryKey(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    token: text("token").notNull().unique(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
  },
  (t) => [index("session_user_id_idx").on(t.userId)],
);

export const account = pgTable(
  "account",
  {
    id: text("id").primaryKey(),
    accountId: text("account_id").notNull(),
    providerId: text("provider_id").notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    accessToken: text("access_token"),
    refreshToken: text("refresh_token"),
    idToken: text("id_token"),
    accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
    refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
    scope: text("scope"),
    password: text("password"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index("account_user_id_idx").on(t.userId)],
);

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const rateLimit = pgTable("rate_limit", {
  id: text("id").primaryKey(),
  key: text("key").notNull().unique(),
  count: integer("count").notNull(),
  lastRequest: bigint("last_request", { mode: "number" }).notNull(),
});
