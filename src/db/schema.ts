import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

/** One verse (or a short range of verses in one chapter), Van Dyck text. */
export const verses = sqliteTable(
  "verses",
  {
    id: text("id").primaryKey(),
    /** Book slug from src/lib/bible-books.ts, e.g. "john". */
    book: text("book").notNull(),
    chapter: integer("chapter").notNull(),
    verseStart: integer("verse_start").notNull(),
    /** Last verse of a range in the same chapter; null for a single verse. */
    verseEnd: integer("verse_end"),
    text: text("text").notNull(),
    /** Text + reference with diacritics and letter variants folded, for search. */
    searchText: text("search_text").notNull(),
    /** File name under DATA_DIR/audio, or null when the verse has no recording. */
    audioFile: text("audio_file"),
    createdAt: integer("created_at").notNull(),
    updatedAt: integer("updated_at").notNull(),
  },
  (t) => [index("verses_book_idx").on(t.book, t.chapter, t.verseStart)]
);

/** A verse someone suggested from the public form, waiting for review. */
export const suggestions = sqliteTable(
  "suggestions",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    text: text("text").notNull(),
    reference: text("reference"),
    /** pending | approved | rejected */
    status: text("status").notNull().default("pending"),
    /** The verse created from this suggestion, once approved. */
    verseId: text("verse_id"),
    createdAt: integer("created_at").notNull(),
  },
  (t) => [index("suggestions_status_idx").on(t.status, t.createdAt)]
);

export type Verse = typeof verses.$inferSelect;
export type Suggestion = typeof suggestions.$inferSelect;
