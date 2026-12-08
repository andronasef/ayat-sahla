import { and, asc, count, desc, eq, sql, type SQL } from "drizzle-orm";
import { getDb } from "@/db";
import { verses, type Verse } from "@/db/schema";
import { normalizeArabic, searchTokens } from "./arabic";
import { BIBLE_BOOKS, bookOrder, getBook } from "./bible-books";
import { createId } from "./id";
import { referenceSearchText, type VerseRef } from "./reference";

export const PAGE_SIZE = 30;

/** Canonical order: Genesis -> Revelation, then chapter, then verse. */
const bookOrderSql = sql.raw(
  `CASE ${verses.book.name} ${BIBLE_BOOKS.map((b, i) => `WHEN '${b.slug}' THEN ${i}`).join(" ")} ELSE 999 END`
);
const canonicalOrder = [asc(bookOrderSql), asc(verses.chapter), asc(verses.verseStart)];

function escapeLike(s: string): string {
  return s.replace(/[\\%_]/g, (c) => "\\" + c);
}

function searchWhere(query: string | undefined): SQL | undefined {
  const tokens = query ? searchTokens(query) : [];
  if (tokens.length === 0) return undefined;
  return and(...tokens.map((t) => sql`${verses.searchText} LIKE ${"%" + escapeLike(t) + "%"} ESCAPE '\\'`));
}

export interface ListOptions {
  query?: string;
  book?: string;
  page?: number;
  pageSize?: number;
  /** "bible" = Genesis to Revelation (default); "newest" = last added first. */
  order?: "bible" | "newest";
}

export async function listVerses(opts: ListOptions = {}): Promise<{ items: Verse[]; total: number }> {
  const db = getDb();
  const pageSize = opts.pageSize ?? PAGE_SIZE;
  const page = Math.max(1, opts.page ?? 1);
  const where = and(searchWhere(opts.query), opts.book ? eq(verses.book, opts.book) : undefined);

  const [items, [{ total }]] = await Promise.all([
    db
      .select()
      .from(verses)
      .where(where)
      .orderBy(...(opts.order === "newest" ? [desc(verses.createdAt)] : canonicalOrder))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ total: count() }).from(verses).where(where),
  ]);
  return { items, total };
}

export async function getVerse(id: string): Promise<Verse | undefined> {
  const [row] = await getDb().select().from(verses).where(eq(verses.id, id)).limit(1);
  return row;
}

/** Number of verses in each book that has any, in Bible order. */
export async function bookCounts(): Promise<{ book: string; count: number }[]> {
  const rows = await getDb()
    .select({ book: verses.book, count: count() })
    .from(verses)
    .groupBy(verses.book);
  return rows.sort((a, b) => bookOrder(a.book) - bookOrder(b.book));
}

export async function totalVerses(): Promise<number> {
  const [{ total }] = await getDb().select({ total: count() }).from(verses);
  return total;
}

/** A verse picked by the day, so everyone sees the same one today. */
export async function verseOfTheDay(now = new Date()): Promise<Verse | undefined> {
  const total = await totalVerses();
  if (total === 0) return undefined;
  const day = Math.floor(now.getTime() / 86_400_000);
  const offset = (day * 7919) % total;
  const [row] = await getDb().select().from(verses).orderBy(...canonicalOrder).limit(1).offset(offset);
  return row;
}

export interface VerseInput extends VerseRef {
  text: string;
}

export type VerseInputError = "book" | "chapter" | "verse" | "text" | "duplicate";

export function validateVerseInput(input: VerseInput): VerseInputError | null {
  const book = getBook(input.book);
  if (!book) return "book";
  if (!Number.isInteger(input.chapter) || input.chapter < 1 || input.chapter > book.chapters) return "chapter";
  if (!Number.isInteger(input.verseStart) || input.verseStart < 1 || input.verseStart > 200) return "verse";
  if (input.verseEnd !== null) {
    if (!Number.isInteger(input.verseEnd) || input.verseEnd <= input.verseStart || input.verseEnd > 200) return "verse";
  }
  const text = input.text.trim();
  if (text.length < 2 || text.length > 4000) return "text";
  return null;
}

function buildSearchText(input: VerseInput): string {
  return `${normalizeArabic(input.text)} ${referenceSearchText(input)}`;
}

async function findDuplicate(input: VerseRef, exceptId?: string): Promise<boolean> {
  const rows = await getDb()
    .select({ id: verses.id })
    .from(verses)
    .where(
      and(
        eq(verses.book, input.book),
        eq(verses.chapter, input.chapter),
        eq(verses.verseStart, input.verseStart),
        input.verseEnd === null ? sql`${verses.verseEnd} IS NULL` : eq(verses.verseEnd, input.verseEnd)
      )
    );
  return rows.some((r) => r.id !== exceptId);
}

export async function createVerse(input: VerseInput): Promise<{ id: string } | { error: VerseInputError }> {
  const error = validateVerseInput(input);
  if (error) return { error };
  if (await findDuplicate(input)) return { error: "duplicate" };
  const now = Date.now();
  const id = createId();
  await getDb().insert(verses).values({
    id,
    book: input.book,
    chapter: input.chapter,
    verseStart: input.verseStart,
    verseEnd: input.verseEnd,
    text: input.text.trim(),
    searchText: buildSearchText(input),
    createdAt: now,
    updatedAt: now,
  });
  return { id };
}

export async function updateVerse(
  id: string,
  input: VerseInput
): Promise<{ id: string } | { error: VerseInputError | "missing" }> {
  const error = validateVerseInput(input);
  if (error) return { error };
  if (!(await getVerse(id))) return { error: "missing" };
  if (await findDuplicate(input, id)) return { error: "duplicate" };
  await getDb()
    .update(verses)
    .set({
      book: input.book,
      chapter: input.chapter,
      verseStart: input.verseStart,
      verseEnd: input.verseEnd,
      text: input.text.trim(),
      searchText: buildSearchText(input),
      updatedAt: Date.now(),
    })
    .where(eq(verses.id, id));
  return { id };
}

export async function deleteVerse(id: string): Promise<Verse | undefined> {
  const existing = await getVerse(id);
  if (existing) await getDb().delete(verses).where(eq(verses.id, id));
  return existing;
}

export async function setVerseAudio(id: string, audioFile: string | null): Promise<void> {
  await getDb().update(verses).set({ audioFile, updatedAt: Date.now() }).where(eq(verses.id, id));
}

