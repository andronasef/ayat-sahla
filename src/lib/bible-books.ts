import { normalizeArabic } from "./arabic";

export type Testament = "old" | "new";

export interface BibleBook {
  slug: string;
  /** Name shown when browsing, e.g. "التكوين". */
  name: string;
  /** Name used in a reference, e.g. "تكوين 1: 1". */
  ref: string;
  testament: Testament;
  chapters: number;
  /** Other spellings and abbreviations accepted when parsing a reference. */
  aliases: string[];
}

const b = (
  slug: string,
  name: string,
  ref: string,
  testament: Testament,
  chapters: number,
  aliases: string[] = []
): BibleBook => ({ slug, name, ref, testament, chapters, aliases });

/** The 66 books in Van Dyck order. */
export const BIBLE_BOOKS: BibleBook[] = [
  b("genesis", "التكوين", "تكوين", "old", 50, ["تك"]),
  b("exodus", "الخروج", "خروج", "old", 40, ["خر"]),
  b("leviticus", "اللاويين", "لاويين", "old", 27, ["لا"]),
  b("numbers", "العدد", "عدد", "old", 36, ["عد"]),
  b("deuteronomy", "التثنية", "تثنية", "old", 34, ["تث"]),
  b("joshua", "يشوع", "يشوع", "old", 24, ["يش"]),
  b("judges", "القضاة", "قضاة", "old", 21, ["قض"]),
  b("ruth", "راعوث", "راعوث", "old", 4, ["را"]),
  b("1-samuel", "صموئيل الأول", "صموئيل الأول", "old", 31, ["1 صموئيل", "1 صم"]),
  b("2-samuel", "صموئيل الثاني", "صموئيل الثاني", "old", 24, ["2 صموئيل", "2 صم"]),
  b("1-kings", "الملوك الأول", "ملوك الأول", "old", 22, ["1 ملوك", "1 مل"]),
  b("2-kings", "الملوك الثاني", "ملوك الثاني", "old", 25, ["2 ملوك", "2 مل"]),
  b("1-chronicles", "أخبار الأيام الأول", "أخبار الأيام الأول", "old", 29, ["1 أخبار", "1 أخ", "أخبار الأول"]),
  b("2-chronicles", "أخبار الأيام الثاني", "أخبار الأيام الثاني", "old", 36, ["2 أخبار", "2 أخ", "أخبار الثاني"]),
  b("ezra", "عزرا", "عزرا", "old", 10, ["عز"]),
  b("nehemiah", "نحميا", "نحميا", "old", 13, ["نح"]),
  b("esther", "أستير", "أستير", "old", 10, ["اس"]),
  b("job", "أيوب", "أيوب", "old", 42, ["اي"]),
  b("psalms", "المزامير", "مزمور", "old", 150, ["مز", "مزامير"]),
  b("proverbs", "الأمثال", "أمثال", "old", 31, ["ام"]),
  b("ecclesiastes", "الجامعة", "جامعة", "old", 12, ["جا"]),
  b("song-of-songs", "نشيد الأنشاد", "نشيد الأنشاد", "old", 8, ["نش", "نشيد"]),
  b("isaiah", "إشعياء", "إشعياء", "old", 66, ["اش"]),
  b("jeremiah", "إرميا", "إرميا", "old", 52, ["ار"]),
  b("lamentations", "مراثي إرميا", "مراثي", "old", 5, ["مرا", "مراثي"]),
  b("ezekiel", "حزقيال", "حزقيال", "old", 48, ["حز"]),
  b("daniel", "دانيال", "دانيال", "old", 12, ["دا"]),
  b("hosea", "هوشع", "هوشع", "old", 14, ["هو"]),
  b("joel", "يوئيل", "يوئيل", "old", 3),
  b("amos", "عاموس", "عاموس", "old", 9, ["عا"]),
  b("obadiah", "عوبديا", "عوبديا", "old", 1, ["عو"]),
  b("jonah", "يونان", "يونان", "old", 4, ["يون"]),
  b("micah", "ميخا", "ميخا", "old", 7, ["مي"]),
  b("nahum", "ناحوم", "ناحوم", "old", 3, ["نا"]),
  b("habakkuk", "حبقوق", "حبقوق", "old", 3, ["حب"]),
  b("zephaniah", "صفنيا", "صفنيا", "old", 3, ["صف"]),
  b("haggai", "حجي", "حجي", "old", 2, ["حج"]),
  b("zechariah", "زكريا", "زكريا", "old", 14, ["زك"]),
  b("malachi", "ملاخي", "ملاخي", "old", 4, ["ملا"]),

  b("matthew", "متى", "متى", "new", 28, ["مت"]),
  b("mark", "مرقس", "مرقس", "new", 16, ["مر"]),
  b("luke", "لوقا", "لوقا", "new", 24, ["لو"]),
  b("john", "يوحنا", "يوحنا", "new", 21, ["يو"]),
  b("acts", "أعمال الرسل", "أعمال", "new", 28, ["اع"]),
  b("romans", "رومية", "رومية", "new", 16, ["رو"]),
  b("1-corinthians", "كورنثوس الأولى", "كورنثوس الأولى", "new", 16, ["1 كورنثوس", "1 كو"]),
  b("2-corinthians", "كورنثوس الثانية", "كورنثوس الثانية", "new", 13, ["2 كورنثوس", "2 كو"]),
  b("galatians", "غلاطية", "غلاطية", "new", 6, ["غل"]),
  b("ephesians", "أفسس", "أفسس", "new", 6, ["اف"]),
  b("philippians", "فيلبي", "فيلبي", "new", 4, ["في"]),
  b("colossians", "كولوسي", "كولوسي", "new", 4, ["كو"]),
  b("1-thessalonians", "تسالونيكي الأولى", "تسالونيكي الأولى", "new", 5, ["1 تسالونيكي", "1 تس"]),
  b("2-thessalonians", "تسالونيكي الثانية", "تسالونيكي الثانية", "new", 3, ["2 تسالونيكي", "2 تس"]),
  b("1-timothy", "تيموثاوس الأولى", "تيموثاوس الأولى", "new", 6, ["1 تيموثاوس", "1 تي"]),
  b("2-timothy", "تيموثاوس الثانية", "تيموثاوس الثانية", "new", 4, ["2 تيموثاوس", "2 تي"]),
  b("titus", "تيطس", "تيطس", "new", 3, ["تي"]),
  b("philemon", "فليمون", "فليمون", "new", 1, ["فل"]),
  b("hebrews", "العبرانيين", "عبرانيين", "new", 13, ["عب"]),
  b("james", "يعقوب", "يعقوب", "new", 5, ["يع"]),
  b("1-peter", "بطرس الأولى", "بطرس الأولى", "new", 5, ["1 بطرس", "1 بط"]),
  b("2-peter", "بطرس الثانية", "بطرس الثانية", "new", 3, ["2 بطرس", "2 بط"]),
  b("1-john", "يوحنا الأولى", "يوحنا الأولى", "new", 5, ["1 يوحنا", "1 يو"]),
  b("2-john", "يوحنا الثانية", "يوحنا الثانية", "new", 1, ["2 يوحنا", "2 يو"]),
  b("3-john", "يوحنا الثالثة", "يوحنا الثالثة", "new", 1, ["3 يوحنا", "3 يو"]),
  b("jude", "يهوذا", "يهوذا", "new", 1, ["يه"]),
  b("revelation", "رؤيا يوحنا", "رؤيا", "new", 22, ["الرؤيا"]),
];

const BY_SLUG = new Map(BIBLE_BOOKS.map((book) => [book.slug, book]));
const ORDER = new Map(BIBLE_BOOKS.map((book, i) => [book.slug, i]));

export function getBook(slug: string): BibleBook | undefined {
  return BY_SLUG.get(slug);
}

/** Position of a book in the Bible (0 = Genesis), for sorting. */
export function bookOrder(slug: string): number {
  return ORDER.get(slug) ?? 999;
}

export const TESTAMENT_LABEL: Record<Testament, string> = {
  old: "العهد القديم",
  new: "العهد الجديد",
};

const key = (s: string) => normalizeArabic(s).replace(/^ال/, "").replace(/ /g, "");

/** Every accepted spelling, folded with spaces and a leading "ال" removed. */
const ALIAS_INDEX: Map<string, BibleBook> = (() => {
  const index = new Map<string, BibleBook>();
  for (const book of BIBLE_BOOKS) {
    for (const alias of [book.ref, book.name, ...book.aliases]) {
      const k = key(alias);
      if (!index.has(k)) index.set(k, book);
    }
  }
  return index;
})();

/** Finds a book by any of its names or abbreviations ("1كو", "كورنثوس الأولى", "يو"). */
export function findBook(text: string): BibleBook | undefined {
  const cleaned = normalizeArabic(text).replace(/^(سفر|رساله|انجيل|انجيل معلمنا)\s+/, "");
  return ALIAS_INDEX.get(key(cleaned));
}
