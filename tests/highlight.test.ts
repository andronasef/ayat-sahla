import { expect, test } from "bun:test";
import { highlightParts } from "@/lib/highlight";

test("highlights a word typed without diacritics inside vocalised text", () => {
  const parts = highlightParts("أَحَبَّ اللهُ الْعَالَمَ", "العالم");
  const marked = parts.filter((p) => p.match).map((p) => p.text);
  expect(marked).toEqual(["الْعَالَمَ"]);
  expect(parts.map((p) => p.text).join("")).toBe("أَحَبَّ اللهُ الْعَالَمَ");
});

test("folds hamza forms the same way search does", () => {
  const marked = highlightParts("إِلَهِي", "الهي").filter((p) => p.match);
  expect(marked.map((p) => p.text)).toEqual(["إِلَهِي"]);
});

test("no query leaves the text whole", () => {
  expect(highlightParts("نص", undefined)).toEqual([{ text: "نص", match: false }]);
});
