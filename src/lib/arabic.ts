const DIACRITICS = /[ؐ-ًؚ-ٰٟۖ-ۭـ]/g;

/**
 * Folds Arabic text for search: drops diacritics and tatweel, unifies alef/hamza,
 * ya/alef maqsura and ta marbuta/ha, turns Arabic-Indic digits into 0-9 and
 * punctuation into single spaces. "اِبْنَ" and "إبن" both become "ابن".
 */
export function normalizeArabic(input: string): string {
  return input
    .replace(DIACRITICS, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** 316 -> "٣١٦" */
export function toArabicDigits(n: number | string): string {
  return String(n).replace(/[0-9]/g, (d) => String.fromCharCode(0x0660 + Number(d)));
}

/** Splits a query into folded search words. */
export function searchTokens(query: string): string[] {
  return normalizeArabic(query).split(" ").filter(Boolean).slice(0, 8);
}
