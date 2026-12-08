import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { VerseCard } from "@/components/verse-card";
import { getBook, TESTAMENT_LABEL } from "@/lib/bible-books";
import { listVerses } from "@/lib/verses";
import { toArabicDigits } from "@/lib/arabic";
import type { Verse } from "@/db/schema";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const book = getBook((await params).slug);
  return book ? { title: `آيات من سفر ${book.name}` } : {};
}

export default async function BookPage({ params }: Props) {
  const book = getBook((await params).slug);
  if (!book) notFound();
  const { items } = await listVerses({ book: book.slug, pageSize: 2000 });

  const chapters = new Map<number, Verse[]>();
  for (const v of items) chapters.set(v.chapter, [...(chapters.get(v.chapter) ?? []), v]);

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 pt-8">
        <Link href="/books" className="inline-flex items-center gap-1 text-muted hover:text-ink mb-4">
          <ChevronRight className="size-4" /> كل الأسفار
        </Link>
        <div className="flex items-center gap-3 mb-2">
          <span className={book.testament === "old" ? "pill-old" : "pill-new"}>{TESTAMENT_LABEL[book.testament]}</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold mb-2">{book.name}</h1>
        <p className="text-muted text-lg mb-6">
          {items.length ? `${toArabicDigits(items.length)} آية في ${toArabicDigits(chapters.size)} أصحاح` : "لسه مفيش آيات من السفر ده."}
        </p>

        {chapters.size > 1 && (
          <nav className="sticky top-16 z-10 -mx-4 px-4 py-3 bg-canvas/90 backdrop-blur mb-4 flex gap-2 overflow-x-auto" aria-label="الأصحاحات">
            {[...chapters.keys()].map((c) => (
              <a
                key={c}
                href={`#ch-${c}`}
                className="shrink-0 rounded-full border-2 border-line bg-surface px-4 h-9 inline-flex items-center font-medium hover:border-sky-500"
              >
                أصحاح {toArabicDigits(c)}
              </a>
            ))}
          </nav>
        )}

        {[...chapters.entries()].map(([chapter, list]) => (
          <section key={chapter} id={`ch-${chapter}`} className="mb-10 scroll-mt-32">
            <h2 className="text-2xl font-extrabold mb-4 flex items-center gap-3">
              <span className="inline-flex size-10 items-center justify-center rounded-xl bg-sun-400 text-ink border-2 border-ink">
                {toArabicDigits(chapter)}
              </span>
              الأصحاح {toArabicDigits(chapter)}
            </h2>
            <div className="flex flex-col gap-4">
              {list.map((v) => (
                <VerseCard key={v.id} verse={v} />
              ))}
            </div>
          </section>
        ))}
      </main>
      <SiteFooter />
    </>
  );
}
