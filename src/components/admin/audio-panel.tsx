"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Circle, Mic, Square, Trash2, Upload } from "lucide-react";

/** Upload, record in the browser, replace or remove the one recording a verse has. */
export function AudioPanel({ verseId, audioUrl }: { verseId: string; audioUrl: string | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [preview, setPreview] = useState<{ blob: Blob; url: string } | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!recording) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [recording]);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview.url); }, [preview]);

  async function upload(file: Blob, name: string) {
    setBusy(true);
    setError(null);
    const res = await fetch(`/api/admin/verses/${verseId}/audio`, {
      method: "POST",
      body: file,
      headers: { "Content-Type": file.type || "application/octet-stream", "X-File-Name": encodeURIComponent(name) },
    });
    setBusy(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "الرفع فشل، جرّب تاني.");
      return;
    }
    setPreview(null);
    router.refresh();
  }

  async function remove() {
    if (!confirm("تمسح التسجيل؟")) return;
    setBusy(true);
    await fetch(`/api/admin/verses/${verseId}/audio`, { method: "DELETE" });
    setBusy(false);
    router.refresh();
  }

  async function startRecording() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // MP4/AAC plays everywhere (incl. older iPhones); fall back to WebM where MP4 recording isn't supported.
      const type = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm"].find((t) => MediaRecorder.isTypeSupported(t));
      const rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      chunks.current = [];
      rec.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks.current, { type: rec.mimeType || "audio/webm" });
        setPreview({ blob, url: URL.createObjectURL(blob) });
      };
      rec.start();
      recorder.current = rec;
      setSeconds(0);
      setRecording(true);
    } catch {
      setError("مش قادر أوصل للمايك. اسمح للمتصفح يستخدمه.");
    }
  }

  function stopRecording() {
    recorder.current?.stop();
    setRecording(false);
  }

  const ext = preview?.blob.type.includes("mp4") ? "m4a" : "webm";

  return (
    <section className="card p-6">
      <h2 className="text-2xl font-extrabold mb-1">التسجيل الصوتي</h2>
      <p className="text-muted mb-5">تسجيل واحد لكل آية. لو رفعت أو سجلت تاني، الجديد هيحل محل القديم.</p>

      {audioUrl ? (
        <div className="flex flex-wrap items-center gap-3 mb-5">
          <audio src={audioUrl} controls className="flex-1 min-w-60" />
          <button type="button" onClick={remove} disabled={busy} className="btn-danger">
            <Trash2 className="size-4" /> امسح
          </button>
        </div>
      ) : (
        <p className="rounded-2xl bg-sun-100 text-sun-700 px-4 py-3 mb-5">الآية دي لسه من غير تسجيل.</p>
      )}

      {preview ? (
        <div className="rounded-2xl bg-sky-50 p-4 flex flex-wrap items-center gap-3">
          <audio src={preview.url} controls className="flex-1 min-w-60" />
          <button type="button" className="btn-primary" disabled={busy} onClick={() => upload(preview.blob, `recording.${ext}`)}>
            {busy ? "بنرفع…" : audioUrl ? "استبدل بالتسجيل ده" : "احفظ التسجيل"}
          </button>
          <button type="button" className="btn-ghost" onClick={() => setPreview(null)}>سجّل تاني</button>
        </div>
      ) : (
        <div className="flex flex-wrap gap-3">
          {recording ? (
            <button type="button" onClick={stopRecording} className="btn bg-coral-500 text-white">
              <Square className="size-4" fill="currentColor" /> وقّف ({seconds} ث)
              <Circle className="size-3 animate-pulse" fill="currentColor" />
            </button>
          ) : (
            <button type="button" onClick={startRecording} disabled={busy} className="btn-sun">
              <Mic className="size-5" /> سجّل من هنا
            </button>
          )}
          <button type="button" onClick={() => fileInput.current?.click()} disabled={busy || recording} className="btn-ghost border-2 border-line">
            <Upload className="size-4" /> {busy ? "بنرفع…" : "ارفع ملف صوت"}
          </button>
          <input
            ref={fileInput}
            type="file"
            accept="audio/*,.mp3,.m4a,.wav,.ogg,.webm,.aac"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void upload(f, f.name);
              e.target.value = "";
            }}
          />
        </div>
      )}
      {error && <p role="alert" className="rounded-2xl bg-coral-100 text-coral-700 px-4 py-3 mt-4">{error}</p>}
      <p className="text-muted text-sm mt-4">الصيغ: mp3، m4a، wav، ogg، webm. أقصى حجم ١٥ ميجا.</p>
    </section>
  );
}
