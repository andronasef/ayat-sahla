import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { VerseForm } from "@/components/admin/verse-form";
import { AudioPanel } from "@/components/admin/audio-panel";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { deleteVerseAction } from "@/actions/admin";
import { getVerse } from "@/lib/verses";
import { formatReference } from "@/lib/reference";
import { audioUrl } from "@/lib/audio";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | undefined>> };

export default async function EditVersePage({ params, searchParams }: Props) {
  const verse = await getVerse((await params).id);
  if (!verse) notFound();
  const created = Boolean((await searchParams).created);

  return (
    <AdminShell>
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <h1 className="text-3xl font-extrabold me-auto">{formatReference(verse)}</h1>
        <Link href={`/verse/${verse.id}`} target="_blank" className="btn-ghost border-2 border-line">
          <ExternalLink className="size-4" /> صفحتها في الموقع
        </Link>
      </div>
      {created && (
        <p className="rounded-2xl bg-leaf-100 text-leaf-700 px-4 py-3 mb-6">الآية اتضافت. فاضل التسجيل الصوتي 👇</p>
      )}

      <div className="flex flex-col gap-6">
        <AudioPanel verseId={verse.id} audioUrl={verse.audioFile ? audioUrl(verse.audioFile) : null} />
        <VerseForm
          key={verse.updatedAt}
          initial={{
            id: verse.id,
            book: verse.book,
            chapter: verse.chapter,
            verseStart: verse.verseStart,
            verseEnd: verse.verseEnd ?? "",
            text: verse.text,
          }}
        />
        <form action={deleteVerseAction} className="self-start">
          <input type="hidden" name="id" value={verse.id} />
          <ConfirmButton message="تمسح الآية دي وتسجيلها؟ مفيش رجوع." className="btn-danger">
            <Trash2 className="size-4" /> امسح الآية
          </ConfirmButton>
        </form>
      </div>
    </AdminShell>
  );
}
