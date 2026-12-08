import Link from "next/link";
import { Check, RotateCcw, Trash2, X } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { deleteSuggestionAction, rejectSuggestionAction, restoreSuggestionAction } from "@/actions/admin";
import { listSuggestions, type SuggestionStatus } from "@/lib/suggestions";
import { toArabicDigits } from "@/lib/arabic";

export const dynamic = "force-dynamic";

const TABS: { status: SuggestionStatus; label: string }[] = [
  { status: "pending", label: "مستنية مراجعة" },
  { status: "approved", label: "اتضافت" },
  { status: "rejected", label: "مرفوضة" },
];

const dateFmt = new Intl.DateTimeFormat("ar-EG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Cairo" });

export default async function SuggestionsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const raw = (await searchParams).status;
  const status: SuggestionStatus = raw === "approved" || raw === "rejected" ? raw : "pending";
  const items = await listSuggestions(status);

  return (
    <AdminShell>
      <h1 className="text-3xl font-extrabold mb-5">الاقتراحات</h1>
      <nav className="flex gap-2 mb-6">
        {TABS.map((t) => (
          <Link
            key={t.status}
            href={`/admin/suggestions?status=${t.status}`}
            className={`rounded-full px-4 h-10 inline-flex items-center font-medium border-2 ${
              t.status === status ? "bg-ink text-white border-ink" : "border-line hover:border-ink"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>

      {items.length === 0 && <div className="card p-10 text-center text-muted">مفيش حاجة هنا.</div>}

      <div className="flex flex-col gap-4">
        {items.map((s) => (
          <article key={s.id} className="card p-5">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mb-3 text-sm">
              <b className="text-base">{s.name}</b>
              <span className="text-muted">{dateFmt.format(new Date(s.createdAt))}</span>
              {s.reference && <span className="pill-new">{s.reference}</span>}
            </div>
            <p className="font-verse text-xl leading-[2] mb-4 whitespace-pre-line">{s.text}</p>
            <div className="flex flex-wrap gap-2">
              {status === "pending" && (
                <>
                  <Link href={`/admin/verses/new?suggestion=${s.id}`} className="btn-primary h-10">
                    <Check className="size-4" /> أضفها كآية
                  </Link>
                  <form action={rejectSuggestionAction}>
                    <input type="hidden" name="id" value={s.id} />
                    <button className="btn-ghost border-2 border-line h-10"><X className="size-4" /> ارفض</button>
                  </form>
                </>
              )}
              {status === "approved" && s.verseId && (
                <Link href={`/admin/verses/${s.verseId}`} className="btn-ghost border-2 border-line h-10">افتح الآية</Link>
              )}
              {status === "rejected" && (
                <form action={restoreSuggestionAction}>
                  <input type="hidden" name="id" value={s.id} />
                  <button className="btn-ghost border-2 border-line h-10"><RotateCcw className="size-4" /> رجّعها للمراجعة</button>
                </form>
              )}
              <form action={deleteSuggestionAction}>
                <input type="hidden" name="id" value={s.id} />
                <ConfirmButton message="تمسح الاقتراح ده؟" className="btn-danger h-10">
                  <Trash2 className="size-4" /> امسح
                </ConfirmButton>
              </form>
            </div>
          </article>
        ))}
      </div>
      {items.length >= 300 && <p className="text-muted mt-4">بنعرض آخر {toArabicDigits(300)} بس.</p>}
    </AdminShell>
  );
}
