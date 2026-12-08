import { AdminShell } from "@/components/admin/admin-shell";
import { VerseForm } from "@/components/admin/verse-form";
import { getSuggestion } from "@/lib/suggestions";

export const dynamic = "force-dynamic";

export default async function NewVersePage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const suggestion = sp.suggestion ? await getSuggestion(sp.suggestion) : undefined;
  return (
    <AdminShell>
      <h1 className="text-3xl font-extrabold mb-2">آية جديدة</h1>
      {suggestion ? (
        <p className="text-muted mb-6">
          من اقتراح <b className="text-ink">{suggestion.name}</b>. راجع النص والشاهد قبل ما تحفظ. بعد الحفظ تقدر تضيف التسجيل.
        </p>
      ) : (
        <p className="text-muted mb-6">بعد ما تحفظ الآية هتقدر تسجّل أو ترفع الصوت بتاعها.</p>
      )}
      <VerseForm
        initial={{ book: "", chapter: "", verseStart: "", verseEnd: "", text: suggestion?.text ?? "" }}
        suggestionId={suggestion?.id}
        hintReference={suggestion?.reference ?? undefined}
      />
    </AdminShell>
  );
}
