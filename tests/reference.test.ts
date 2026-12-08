import { describe, expect, test } from "bun:test";
import { normalizeArabic, searchTokens } from "@/lib/arabic";
import { formatReference, parseReference } from "@/lib/reference";
import { BIBLE_BOOKS, findBook } from "@/lib/bible-books";

describe("normalizeArabic", () => {
  test("drops diacritics and folds letter variants", () => {
    expect(normalizeArabic("لأَنَّهُ هكَذَا أَحَبَّ اللهُ الْعَالَمَ")).toBe("لانه هكذا احب الله العالم");
    expect(normalizeArabic("إبن")).toBe(normalizeArabic("اِبْن"));
    expect(normalizeArabic("مُعطى")).toBe("معطي");
    expect(normalizeArabic("الحياة")).toBe("الحياه");
  });
  test("turns Arabic-Indic digits and punctuation into plain tokens", () => {
    expect(normalizeArabic("يوحنا ٣: ١٦")).toBe("يوحنا 3 16");
    expect(searchTokens("  يو ٣:١٦ ")).toEqual(["يو", "3", "16"]);
  });
});

describe("references", () => {
  test("formats with Arabic digits", () => {
    expect(formatReference({ book: "john", chapter: 3, verseStart: 16, verseEnd: null })).toBe("يوحنا ٣: ١٦");
    expect(formatReference({ book: "1-corinthians", chapter: 13, verseStart: 4, verseEnd: 7 })).toBe(
      "كورنثوس الأولى ١٣: ٤-٧"
    );
  });

  test.each([
    ["يوحنا 3: 16", "john", 3, 16, null],
    ["يو ٣:١٦", "john", 3, 16, null],
    ["1كو 13: 4-7", "1-corinthians", 13, 4, 7],
    ["1 كورنثوس 13:4", "1-corinthians", 13, 4, null],
    ["كورنثوس الأولى ١٣: ٤", "1-corinthians", 13, 4, null],
    ["مزمور 23: 1", "psalms", 23, 1, null],
    ["المزامير 119: 105", "psalms", 119, 105, null],
    ["فيلبي 4: 13", "philippians", 4, 13, null],
    ["سفر الأمثال 3: 5-6", "proverbs", 3, 5, 6],
    ["رؤيا 3: 20", "revelation", 3, 20, null],
    ["1 يو 4: 8", "1-john", 4, 8, null],
  ])("parses %s", (input, book, chapter, start, end) => {
    const r = parseReference(input);
    expect(r).not.toBeNull();
    expect([r!.book, r!.chapter, r!.verseStart, r!.verseEnd]).toEqual([book, chapter, start, end]);
  });

  test("rejects nonsense and impossible chapters", () => {
    expect(parseReference("hello")).toBeNull();
    expect(parseReference("يوحنا 30: 1")).toBeNull();
    expect(parseReference("يوحنا 3: 17-16")).toBeNull();
  });

  test("every book is found by its own names", () => {
    for (const book of BIBLE_BOOKS) {
      expect(findBook(book.ref)?.slug).toBe(book.slug);
      expect(findBook(book.name)?.slug).toBe(book.slug);
      for (const a of book.aliases) expect(findBook(a)?.slug).toBe(book.slug);
    }
  });
});

import { parseImport } from "@/lib/import";

describe("bulk import", () => {
  test("reads both line shapes and skips blanks", () => {
    const rows = parseImport(
      "يوحنا 3: 16 | لأنه هكذا أحب الله العالم\n\n«الرب راعيّ فلا يعوزني شيء» (مز ٢٣: ١)\nسطر من غير شاهد"
    );
    expect(rows.length).toBe(3);
    expect([rows[0].ref?.book, rows[0].text]).toEqual(["john", "لأنه هكذا أحب الله العالم"]);
    expect([rows[1].ref?.book, rows[1].ref?.chapter, rows[1].text]).toEqual(["psalms", 23, "الرب راعيّ فلا يعوزني شيء"]);
    expect(rows[2].ref).toBeNull();
    expect(rows[2].line).toBe(4);
  });
});
