"use client";

import { useActionState } from "react";
import { importVersesAction, type ImportState } from "@/actions/admin";
import { toArabicDigits } from "@/lib/arabic";

export function ImportForm() {
  const [state, action, pending] = useActionState<ImportState, FormData>(importVersesAction, {});
  return (
    <div className="flex flex-col gap-6">
      <form action={action} className="card p-6 flex flex-col gap-4">
        <label htmlFor="lines" className="label">الآيات، كل آية في سطر</label>
        <textarea
          id="lines"
          name="lines"
          rows={14}
          required
          className="input font-verse text-lg"
          placeholder={"يوحنا 3: 16 | لأَنَّهُ هكَذَا أَحَبَّ اللهُ الْعَالَمَ…\nاَلرَّبُّ رَاعِيَّ فَلاَ يُعْوِزُنِي شَيْءٌ. (مزمور 23: 1)"}
        />
        <button className="btn-sun self-start" disabled={pending}>{pending ? "بنضيف…" : "أضف الآيات"}</button>
      </form>

      {state.added !== undefined && (
        <div className="card p-6">
          <p className="text-lg mb-3">
            اتضاف <b className="text-leaf-700">{toArabicDigits(state.added)}</b> آية
            {state.skipped?.length ? <>، واتساب <b className="text-coral-700">{toArabicDigits(state.skipped.length)}</b></> : null}.
          </p>
          {state.skipped && state.skipped.length > 0 && (
            <ul className="divide-y divide-line text-sm">
              {state.skipped.map((s) => (
                <li key={s.line} className="py-2 flex gap-3">
                  <span className="text-muted shrink-0">سطر {toArabicDigits(s.line)}</span>
                  <span className="text-coral-700 shrink-0">{s.reason}</span>
                  <span className="truncate">{s.raw}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
