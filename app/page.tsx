import Link from "next/link";
import { BookOpen, Sparkles } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SearchBox } from "@/components/search-box";
import { VerseCard } from "@/components/verse-card";
import { Pagination } from "@/components/pagination";
import { AppsSection } from "@/components/apps-section";
import { AudioButton } from "@/components/audio-button";
import { CopyButton, ShareButton } from "@/components/verse-actions";
import { listVerses, PAGE_SIZE, verseOfTheDay } from "@/lib/verses";
import { formatReference } from "@/lib/reference";
import { toArabicDigits } from "@/lib/arabic";
import { audioUrl } from "@/lib/audio";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function HomePage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 100) : "";
  const page = Math.max(1, Number(sp.page) || 1);
  const [{ items, total }, today] = await Promise.all([
    listVerses({ query: q, page }),
    !q && page === 1 ? verseOfTheDay() : Promise.resolve(undefined),
  ]);

  const pageHref = (p: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (p > 1) params.set("page", String(p));
    const s = params.toString();
    return (s ? `/?${s}` : "/") + "#verses";
  };

  return (
    <>
      <SiteHeader />
      <main>
        <section className="dots border-b border-line">
          <div className="mx-auto max-w-3xl px-4 pt-12 pb-14 text-center">
            <span className="pill bg-sun-100 text-sun-700 mb-5">
              <Sparkles className="size-4" /> لخدام مدارس الأحد ولكل اللي بيحب يحفظ
            </span>
            <h1 className="text-5xl sm:text-6xl font-extrabold mb-4">
              آيات <span className="text-sky-500">سهلة</span> تتحفظ
            </h1>
            <p className="text-lg text-muted mb-8 leading-relaxed">
              آيات قصيرة من الكتاب المقدس، ولكل آية تسجيل صوتي يساعدك تحفظها وتحفّظها لولادك.
            </p>
            <SearchBox initial={q} />
          </div>
        </section>

        <div className="mx-auto max-w-3xl px-4">
          {today && (
            <section className="mt-10 rounded-[1.75rem] bg-sky-500 text-white p-6 sm:p-8 relative overflow-hidden">
              <svg className="absolute -left-8 -top-8 size-40 text-white/10" viewBox="0 0 100 100" aria-hidden="true">
                <circle cx="50" cy="50" r="50" fill="currentColor" />
              </svg>
              <div className="relative">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <h2 className="text-xl font-extrabold text-sun-300">آية النهارده</h2>
                  <div className="flex items-center gap-0.5 [&_.icon-btn]:text-white/80 [&_.icon-btn:hover]:bg-white/15 [&_.icon-btn:hover]:text-white">
                    <CopyButton text={today.text} reference={formatReference(today)} />
                    <ShareButton text={today.text} reference={formatReference(today)} path={`/verse/${today.id}`} />
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <p className="font-verse text-2xl sm:text-[1.7rem] leading-[2.1] flex-1">{today.text}</p>
                  {today.audioFile && <AudioButton src={audioUrl(today.audioFile)} label={formatReference(today)} size="lg" />}
                </div>
                <Link href={`/verse/${today.id}`} className="inline-block mt-3 font-semibold text-sun-300 hover:underline">
                  ({formatReference(today)})
                </Link>
              </div>
            </section>
          )}

          <section id="verses" className="mt-12 scroll-mt-20">
            <div className="flex items-end justify-between gap-3 mb-5">
              <h2 className="text-3xl font-extrabold">{q ? "نتايج البحث" : "كل الآيات"}</h2>
              <span className="text-muted pb-1">{toArabicDigits(total)} آية</span>
            </div>

            {items.length > 0 ? (
              <div className="flex flex-col gap-4">
                {items.map((v) => (
                  <VerseCard key={v.id} verse={v} query={q} />
                ))}
              </div>
            ) : (
              <div className="card p-10 text-center">
                <BookOpen className="size-12 mx-auto text-sky-500 mb-3" />
                {q ? (
                  <>
                    <p className="text-lg font-medium mb-1">مالقيناش آية فيها «{q}»</p>
                    <p className="text-muted mb-5">جرّب كلمة تانية، أو اقترح الآية علينا ونضيفها.</p>
                    <Link href="/suggest" className="btn-sun">اقترح آية</Link>
                  </>
                ) : (
                  <p className="text-lg text-muted">لسه مفيش آيات. قريب جدًا إن شاء الله.</p>
                )}
              </div>
            )}

            <Pagination page={page} total={total} pageSize={PAGE_SIZE} href={pageHref} />
          </section>

          <AppsSection />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
