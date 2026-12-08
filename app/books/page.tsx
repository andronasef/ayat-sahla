import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BIBLE_BOOKS, TESTAMENT_LABEL, type Testament } from "@/lib/bible-books";
import { bookCounts } from "@/lib/verses";
import { toArabicDigits } from "@/lib/arabic";

export const dynamic = "force-dynamic";
export const metadata = { title: "تصفح بالأسفار", description: "الآيات مترتبة حسب أسفار الكتاب المقدس." };

export default async function BooksPage() {
  const counts = new Map((await bookCounts()).map((c) => [c.book, c.count]));
  const testaments: Testament[] = ["old", "new"];

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-5xl px-4 pt-10">
        <h1 className="text-4xl sm:text-5xl font-extrabold mb-2">تصفح بالأسفار</h1>
        <p className="text-muted text-lg mb-10">اختار سفر وشوف الآيات اللي فيه، مترتبة بالأصحاح.</p>

        {testaments.map((t) => {
          const books = BIBLE_BOOKS.filter((b) => b.testament === t);
          const withVerses = books.filter((b) => counts.has(b.slug));
          return (
            <section key={t} className="mb-12">
              <div className="flex items-center gap-3 mb-4">
                <span className={`size-3 rounded-full ${t === "old" ? "bg-sun-400" : "bg-sky-500"}`} />
                <h2 className="text-2xl font-extrabold">{TESTAMENT_LABEL[t]}</h2>
                <span className="text-muted text-sm">
                  {toArabicDigits(withVerses.length)} من {toArabicDigits(books.length)} سفر فيهم آيات
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {books.map((b) => {
                  const n = counts.get(b.slug) ?? 0;
                  if (n === 0) {
                    return (
                      <div key={b.slug} className="rounded-2xl border-2 border-dashed border-line px-4 py-3 text-muted/70">
                        {b.name}
                      </div>
                    );
                  }
                  return (
                    <Link
                      key={b.slug}
                      href={`/books/${b.slug}`}
                      className={`group rounded-2xl border-2 px-4 py-3 flex items-center justify-between gap-2 transition hover:-translate-y-0.5 ${
                        t === "old"
                          ? "bg-sun-100 border-sun-300 hover:border-sun-700"
                          : "bg-sky-50 border-sky-100 hover:border-sky-500"
                      }`}
                    >
                      <span className="font-semibold">{b.name}</span>
                      <span
                        className={`text-sm rounded-full px-2.5 py-0.5 font-semibold ${
                          t === "old" ? "bg-sun-400 text-ink" : "bg-sky-500 text-white"
                        }`}
                      >
                        {toArabicDigits(n)}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          );
        })}
      </main>
      <SiteFooter />
    </>
  );
}
