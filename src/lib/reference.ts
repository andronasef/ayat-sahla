import { normalizeArabic, toArabicDigits } from "./arabic";
import { findBook, getBook, type BibleBook } from "./bible-books";

export interface VerseRef {
  book: string;
  chapter: number;
  verseStart: number;
  verseEnd: number | null;
}

/** "يوحنا ٣: ١٦" or "يوحنا ٣: ١٦-١٧" */
export function formatReference(ref: VerseRef): string {
  const book = getBook(ref.book);
  const name = book?.ref ?? ref.book;
  const verses =
    ref.verseEnd && ref.verseEnd !== ref.verseStart
      ? `${toArabicDigits(ref.verseStart)}-${toArabicDigits(ref.verseEnd)}`
      : toArabicDigits(ref.verseStart);
  return `${name} ${toArabicDigits(ref.chapter)}: ${verses}`;
}

/** Same reference with Western digits, folded for the search index. */
export function referenceSearchText(ref: VerseRef): string {
  const book = getBook(ref.book);
  const parts = [book?.ref, book?.name, ref.chapter, ref.verseStart, ref.verseEnd ?? ""];
  return normalizeArabic(parts.filter((p) => p !== undefined).join(" "));
}

export type ParsedReference = VerseRef & { bookInfo: BibleBook };

/**
 * Reads a typed reference such as "يو 3: 16", "1كو 13: 4-7" or "مزمور ٢٣: ١".
 * Returns null when the book or the numbers can't be made out.
 */
export function parseReference(input: string): ParsedReference | null {
  const s = normalizeArabic(input);
  const m = s.match(/^([123])?\s*([^\d]+?)\s*(\d+)\s+(\d+)(?:\s+(\d+))?$/);
  if (!m) return null;
  const [, ordinal, bookText, ch, start, end] = m;
  const bookInfo = findBook(ordinal ? `${ordinal} ${bookText}` : bookText);
  if (!bookInfo) return null;
  const chapter = Number(ch);
  const verseStart = Number(start);
  const verseEnd = end ? Number(end) : null;
  if (chapter < 1 || chapter > bookInfo.chapters || verseStart < 1) return null;
  if (verseEnd !== null && verseEnd <= verseStart) return null;
  return { book: bookInfo.slug, bookInfo, chapter, verseStart, verseEnd };
}
