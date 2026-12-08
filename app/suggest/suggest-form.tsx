"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Heart, Send } from "lucide-react";
import { suggestAction, type SuggestState } from "./actions";

const MESSAGES: Record<string, string> = {
  name: "اكتب اسمك (من حرفين لـ ٦٠ حرف).",
  text: "اكتب الآية (من ٥ حروف لـ ١٥٠٠ حرف).",
  reference: "الشاهد طويل شوية، اختصره.",
  spam: "من فضلك من غير لينكات.",
  rate_limited: "بعت اقتراحات كتير في وقت قليل. جرّب تاني بعد شوية.",
  full: "عندنا اقتراحات كتير مستنية مراجعة. جرّب تاني بعد كام يوم.",
};

export function SuggestForm() {
  const [state, action, pending] = useActionState<SuggestState, FormData>(suggestAction, {});
  const [startedAt, setStartedAt] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => setStartedAt(Date.now()), []);
  useEffect(() => {
    if (state.ok) {
      formRef.current?.reset();
      setStartedAt(Date.now());
    }
  }, [state]);

  if (state.ok) {
    return (
      <div className="card p-8 text-center">
        <Heart className="size-12 mx-auto text-coral-500 mb-3" fill="currentColor" />
        <h2 className="text-2xl font-extrabold mb-2">شكرًا! وصلنا اقتراحك</h2>
        <p className="text-muted mb-6">هنراجع الآية ونضيفها قريب إن شاء الله.</p>
        <button type="button" className="btn-primary" onClick={() => location.reload()}>
          اقترح آية كمان
        </button>
      </div>
    );
  }

  return (
    <form ref={formRef} action={action} className="card p-6 sm:p-8 flex flex-col gap-5">
      <div>
        <label htmlFor="name" className="label">اسمك</label>
        <input id="name" name="name" required minLength={2} maxLength={60} className="input" autoComplete="name" />
      </div>
      <div>
        <label htmlFor="text" className="label">الآية</label>
        <textarea id="text" name="text" required minLength={5} maxLength={1500} rows={4} className="input font-verse text-lg" />
      </div>
      <div>
        <label htmlFor="reference" className="label">
          الشاهد <span className="text-muted font-normal">(لو عارفه، زي: يوحنا ٣: ١٦)</span>
        </label>
        <input id="reference" name="reference" maxLength={80} className="input" />
      </div>

      {/* Bots fill every field; people never see this one. */}
      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="hidden" name="startedAt" value={startedAt} />

      {state.error && (
        <p role="alert" className="rounded-2xl bg-coral-100 text-coral-700 px-4 py-3">
          {MESSAGES[state.error]}
        </p>
      )}

      <button type="submit" className="btn-sun self-start" disabled={pending || !startedAt}>
        <Send className="size-5 -scale-x-100" />
        {pending ? "بنبعت…" : "ابعت الاقتراح"}
      </button>
    </form>
  );
}
