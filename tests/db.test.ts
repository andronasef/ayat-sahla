import { beforeEach, describe, expect, test } from "bun:test";
import { migrate } from "drizzle-orm/libsql/migrator";
import { createDatabase, setDatabase } from "@/db";
import { clearRateLimits } from "@/lib/rate-limit";
import { createVerse, listVerses, updateVerse, bookCounts } from "@/lib/verses";
import { listSuggestions, submitSuggestion } from "@/lib/suggestions";

beforeEach(async () => {
  const conn = createDatabase("file::memory:");
  await migrate(conn.db, { migrationsFolder: "./drizzle" });
  setDatabase(conn);
  clearRateLimits();
});

describe("verses", () => {
  test("search ignores diacritics, and lists in Bible order", async () => {
    await createVerse({ book: "john", chapter: 3, verseStart: 16, verseEnd: null, text: "لأَنَّهُ هكَذَا أَحَبَّ اللهُ الْعَالَمَ" });
    await createVerse({ book: "psalms", chapter: 23, verseStart: 1, verseEnd: null, text: "اَلرَّبُّ رَاعِيَّ فَلاَ يُعْوِزُنِي شَيْءٌ." });
    await createVerse({ book: "genesis", chapter: 1, verseStart: 1, verseEnd: null, text: "فِي الْبَدْءِ خَلَقَ اللهُ" });

    expect((await listVerses()).items.map((v) => v.book)).toEqual(["genesis", "psalms", "john"]);
    expect((await listVerses({ query: "العالم" })).items.map((v) => v.book)).toEqual(["john"]);
    expect((await listVerses({ query: "يوحنا ٣" })).total).toBe(1);
    expect((await listVerses({ query: "راعي" })).items[0].book).toBe("psalms");
    expect((await listVerses({ query: "100%" })).total).toBe(0);
    expect(await bookCounts()).toEqual([
      { book: "genesis", count: 1 },
      { book: "psalms", count: 1 },
      { book: "john", count: 1 },
    ]);
  });

  test("rejects bad input and duplicates", async () => {
    const ok = await createVerse({ book: "john", chapter: 3, verseStart: 16, verseEnd: null, text: "نص" });
    expect("id" in ok).toBe(true);
    expect(await createVerse({ book: "john", chapter: 3, verseStart: 16, verseEnd: null, text: "تاني" })).toEqual({ error: "duplicate" });
    expect(await createVerse({ book: "nope", chapter: 1, verseStart: 1, verseEnd: null, text: "نص" })).toEqual({ error: "book" });
    expect(await createVerse({ book: "john", chapter: 22, verseStart: 1, verseEnd: null, text: "نص" })).toEqual({ error: "chapter" });
    expect(await createVerse({ book: "john", chapter: 3, verseStart: 17, verseEnd: 16, text: "نص" })).toEqual({ error: "verse" });
    // A range starting at the same verse is a different entry.
    expect("id" in (await createVerse({ book: "john", chapter: 3, verseStart: 16, verseEnd: 17, text: "نص" }))).toBe(true);
    // Updating a verse to its own reference is not a duplicate.
    const id = (ok as { id: string }).id;
    expect(await updateVerse(id, { book: "john", chapter: 3, verseStart: 16, verseEnd: null, text: "معدّل" })).toEqual({ id });
  });
});

describe("suggestions", () => {
  const base = { name: "مينا", text: "الله محبة", reference: "1 يو 4: 8", website: "", ip: "1.1.1.1" };
  const now = 1_000_000_000;

  test("stores a normal suggestion", async () => {
    expect(await submitSuggestion({ ...base, startedAt: now - 10_000 }, now)).toEqual({ ok: true });
    expect((await listSuggestions("pending")).map((s) => s.name)).toEqual(["مينا"]);
  });

  test("silently drops bots (honeypot or too fast)", async () => {
    expect(await submitSuggestion({ ...base, website: "x", startedAt: now - 10_000 }, now)).toEqual({ ok: true });
    expect(await submitSuggestion({ ...base, startedAt: now - 500 }, now)).toEqual({ ok: true });
    expect(await listSuggestions("pending")).toEqual([]);
  });

  test("refuses links, empty fields and floods", async () => {
    const t = now - 10_000;
    expect(await submitSuggestion({ ...base, text: "شوف www.spam.com", startedAt: t }, now)).toEqual({ ok: false, error: "spam" });
    expect(await submitSuggestion({ ...base, name: " ", startedAt: t }, now)).toEqual({ ok: false, error: "name" });
    for (let i = 0; i < 5; i++) await submitSuggestion({ ...base, text: `آية رقم ${i}`, startedAt: t }, now);
    expect(await submitSuggestion({ ...base, text: "آية كمان", startedAt: t }, now)).toEqual({ ok: false, error: "rate_limited" });
  });

  test("keeps one copy of the same text", async () => {
    await submitSuggestion({ ...base, startedAt: now - 10_000 }, now);
    await submitSuggestion({ ...base, ip: "2.2.2.2", startedAt: now - 10_000 }, now);
    expect((await listSuggestions("pending")).length).toBe(1);
  });
});
