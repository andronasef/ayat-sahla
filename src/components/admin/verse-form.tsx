"use client";

import { useActionState, useState } from "react";
import { Check, Wand2 } from "lucide-react";
import { BIBLE_BOOKS, TESTAMENT_LABEL } from "@/lib/bible-books";
import { parseReference } from "@/lib/reference";
import { createVerseAction, updateVerseAction, type VerseFormState } from "@/actions/admin";

const ERRORS: Record<string, string> = {
  book: "اختار السفر.",
  chapter: "رقم الأصحاح مش مظبوط للسفر ده.",
  verse: "رقم العدد مش مظبوط (ولو فيه «لحد عدد» لازم يكون أكبر من الأول).",
  text: "اكتب نص الآية.",
  duplicate: "الآية دي موجودة قبل كده بنفس الشاهد.",
  missing: "الآية دي مش موجودة (يمكن اتمسحت).",
};

export interface VerseFormValues {
  id?: string;
  book: string;
  chapter: number | "";
  verseStart: number | "";
  verseEnd: number | "" | null;
  text: string;
}

export function VerseForm({
  initial,
  suggestionId,
  hintReference,
}: {
  initial: VerseFormValues;
  suggestionId?: string;
  /** Free-text reference (e.g. from a suggestion) to fill the fields from. */
  hintReference?: string;
}) {
  const editing = Boolean(initial.id);
  const [state, action, pending] = useActionState<VerseFormState, FormData>(
    editing ? updateVerseAction : createVerseAction,
    {}
  );

  const parsedHint = hintReference ? parseReference(hintReference) : null;
  const [values, setValues] = useState<VerseFormValues>(
    parsedHint && !editing
      ? { ...initial, book: parsedHint.book, chapter: parsedHint.chapter, verseStart: parsedHint.verseStart, verseEnd: parsedHint.verseEnd ?? "" }
      : initial
  );
  const [quick, setQuick] = useState(hintReference ?? "");
  const [quickError, setQuickError] = useState(false);
  const set = (patch: Partial<VerseFormValues>) => setValues((v) => ({ ...v, ...patch }));

  function applyQuick() {
    const r = parseReference(quick);
    setQuickError(!r);
    if (r) set({ book: r.book, chapter: r.chapter, verseStart: r.verseStart, verseEnd: r.verseEnd ?? "" });
  }

  const book = BIBLE_BOOKS.find((b) => b.slug === values.book);

  return (
    <form action={action} className="card p-6 flex flex-col gap-5">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      {suggestionId && <input type="hidden" name="suggestionId" value={suggestionId} />}

      <div className="rounded-2xl bg-sky-50 p-4">
        <label htmlFor="quick" className="label">اكتب الشاهد بسرعة</label>
        <div className="flex gap-2">
          <input
            id="quick"
            value={quick}
            onChange={(e) => setQuick(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyQuick();
              }
            }}
            placeholder="يو ٣: ١٦  أو  1كو 13: 4-7"
            className="input"
          />
          <button type="button" onClick={applyQuick} className="btn-primary shrink-0">
            <Wand2 className="size-4" /> املا
          </button>
        </div>
        {quickError && <p className="text-coral-700 text-sm mt-2">مش قادر أفهم الشاهد ده، املا الخانات تحت بإيدك.</p>}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="col-span-2">
          <label htmlFor="book" className="label">السفر</label>
          <select id="book" name="book" required value={values.book} onChange={(e) => set({ book: e.target.value })} className="input">
            <option value="">اختار…</option>
            {(["old", "new"] as const).map((t) => (
              <optgroup key={t} label={TESTAMENT_LABEL[t]}>
                {BIBLE_BOOKS.filter((b) => b.testament === t).map((b) => (
                  <option key={b.slug} value={b.slug}>{b.name}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="chapter" className="label">الأصحاح</label>
          <input id="chapter" name="chapter" type="number" min={1} max={book?.chapters} required inputMode="numeric"
            value={values.chapter} onChange={(e) => set({ chapter: e.target.value === "" ? "" : Number(e.target.value) })} className="input" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label htmlFor="verseStart" className="label">عدد</label>
            <input id="verseStart" name="verseStart" type="number" min={1} required inputMode="numeric"
              value={values.verseStart} onChange={(e) => set({ verseStart: e.target.value === "" ? "" : Number(e.target.value) })} className="input px-3" />
          </div>
          <div>
            <label htmlFor="verseEnd" className="label">لحد</label>
            <input id="verseEnd" name="verseEnd" type="number" min={1} inputMode="numeric" placeholder="—"
              value={values.verseEnd ?? ""} onChange={(e) => set({ verseEnd: e.target.value === "" ? "" : Number(e.target.value) })} className="input px-3" />
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="text" className="label">نص الآية (فاندايك)</label>
        <textarea id="text" name="text" required rows={4} value={values.text} onChange={(e) => set({ text: e.target.value })}
          className="input font-verse text-xl" />
      </div>

      {state.error && <p role="alert" className="rounded-2xl bg-coral-100 text-coral-700 px-4 py-3">{ERRORS[state.error]}</p>}
      {state.savedAt && !state.error && (
        <p className="rounded-2xl bg-leaf-100 text-leaf-700 px-4 py-3 inline-flex items-center gap-2"><Check className="size-4" /> اتحفظت.</p>
      )}

      <button className="btn-sun self-start" disabled={pending}>
        {pending ? "بنحفظ…" : editing ? "احفظ التعديل" : "أضف الآية"}
      </button>
    </form>
  );
}
