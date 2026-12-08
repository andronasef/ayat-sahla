import Link from "next/link";
import type { Verse } from "@/db/schema";
import { getBook } from "@/lib/bible-books";
import { formatReference } from "@/lib/reference";
import { audioUrl } from "@/lib/audio";
import { AudioButton } from "./audio-button";
import { CopyButton, ShareButton } from "./verse-actions";
import { Highlight } from "./highlight";

export function VerseCard({ verse, query }: { verse: Verse; query?: string }) {
  const reference = formatReference(verse);
  const testament = getBook(verse.book)?.testament ?? "new";
  const path = `/verse/${verse.id}`;
  return (
    <article className="card p-5 sm:p-6 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <Link href={path} className={testament === "old" ? "pill-old" : "pill-new"}>
          {reference}
        </Link>
        <div className="flex items-center gap-0.5 -my-1">
          <CopyButton text={verse.text} reference={reference} />
          <ShareButton text={verse.text} reference={reference} path={path} />
        </div>
      </div>
      <div className="flex items-start gap-4">
        <p className="verse-text text-[1.35rem] sm:text-2xl flex-1">
          <Highlight text={verse.text} query={query} />
        </p>
        {verse.audioFile && (
          <div className="pt-1 shrink-0">
            <AudioButton src={audioUrl(verse.audioFile)} label={reference} />
          </div>
        )}
      </div>
    </article>
  );
}
