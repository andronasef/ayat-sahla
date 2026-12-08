export const SITE_NAME = "آيات سهلة";
export const SITE_DESCRIPTION = "آيات من الكتاب المقدس سهلة الحفظ، مع تسجيل صوتي لكل آية. لخدام مدارس الأحد وكل اللي بيحب يحفظ كلمة ربنا.";

export function siteUrl(): string {
  return (process.env.SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
}
