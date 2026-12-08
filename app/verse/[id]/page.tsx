import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AudioButton } from "@/components/audio-button";
import { CopyButton, ShareButton } from "@/components/verse-actions";
import { AppsSection } from "@/components/apps-section";
import { VerseCard } from "@/components/verse-card";
import { getVerse, listVerses } from "@/lib/verses";
import { formatReference } from "@/lib/reference";
import { getBook } from "@/lib/bible-books";
import { audioUrl } from "@/lib/audio";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props) {
  const verse = await getVerse((await params).id);
  if (!verse) return {};
  const reference = formatReference(verse);
  return {
    title: reference,
    description: verse.text,
    openGraph: { title: reference, description: verse.text },
  };
}

export default async function VersePage({ params }: Props) {
  const verse = await getVerse((await params).id);
  if (!verse) notFound();
  const book = getBook(verse.book);
  const reference = formatReference(verse);
  const more = (await listVerses({ book: verse.book, pageSize: 6 })).items.filter((v) => v.id !== verse.id).slice(0, 4);
  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`«${verse.text}» (${reference})`)}`;

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 pt-8">
        <Link href="/" className="inline-flex items-center gap-1 text-muted hover:text-ink mb-6">
          <ChevronRight className="size-4" /> كل الآيات
        </Link>

        <article className="card p-6 sm:p-10 text-center relative overflow-hidden">
          <div className={`absolute inset-x-0 top-0 h-2 ${book?.testament === "old" ? "bg-sun-400" : "bg-sky-500"}`} />
          <p className="verse-text text-[1.7rem] sm:text-[2.2rem] leading-[2.2] mb-6">{verse.text}</p>
          <h1 className="font-display text-2xl font-extrabold text-sky-600 mb-8">({reference})</h1>

          <div className="flex flex-col items-center gap-6">
            {verse.audioFile ? (
              <div className="flex items-center gap-3">
                <AudioButton src={audioUrl(verse.audioFile)} label={reference} size="lg" />
                <span className="text-muted">اسمع الآية</span>
              </div>
            ) : null}
            <div className="flex items-center gap-2">
              <CopyButton text={verse.text} reference={reference} />
              <ShareButton text={verse.text} reference={reference} path={`/verse/${verse.id}`} />
              <a href={whatsapp} target="_blank" rel="noopener" className="btn bg-leaf-100 text-leaf-700 hover:bg-leaf-500 hover:text-white h-10">
                ابعتها واتساب
              </a>
            </div>
          </div>
        </article>

        {more.length > 0 && book && (
          <section className="mt-12">
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="text-2xl font-extrabold">آيات تانية من {book.name}</h2>
              <Link href={`/books/${book.slug}`} className="text-sky-600 font-medium hover:underline">
                كل آيات السفر
              </Link>
            </div>
            <div className="flex flex-col gap-4">
              {more.map((v) => (
                <VerseCard key={v.id} verse={v} />
              ))}
            </div>
          </section>
        )}

        <AppsSection />
      </main>
      <SiteFooter />
    </>
  );
}
