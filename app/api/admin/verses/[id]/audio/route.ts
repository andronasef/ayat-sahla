import { cookies } from "next/headers";
import { ADMIN_COOKIE, getAdminKey, getSessionSecret, verifySession } from "@/lib/auth/session-core";
import { audioExtension, MAX_AUDIO_BYTES, removeAudio, saveAudio } from "@/lib/audio";
import { getVerse, setVerseAudio } from "@/lib/verses";

async function authorized(req: Request): Promise<boolean> {
  let ok = false;
  try {
    ok = Boolean(getAdminKey()) && (await verifySession(getSessionSecret(), (await cookies()).get(ADMIN_COOKIE)?.value));
  } catch {
    ok = false;
  }
  // Read the refused body to the end (capped) so the connection closes cleanly.
  if (!ok && req.body) {
    const reader = req.body.getReader();
    for (let read = 0; read < MAX_AUDIO_BYTES * 2; ) {
      const { done, value } = await reader.read();
      if (done) break;
      read += value.byteLength;
    }
    await reader.cancel().catch(() => {});
  }
  return ok;
}

const json = (body: unknown, status = 200) => Response.json(body, { status });

/** Reads at most `limit` bytes of the body; null if it's longer. */
async function readBody(req: Request, limit: number): Promise<Uint8Array | null> {
  if (!req.body) return new Uint8Array();
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > limit) {
      await reader.cancel().catch(() => {});
      return null;
    }
    chunks.push(value);
  }
  const out = new Uint8Array(size);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.byteLength;
  }
  return out;
}

/**
 * Upload (or replace) the recording of a verse. The body is the audio file itself,
 * with its Content-Type and the original name in X-File-Name (URI-encoded).
 * (A multipart form would hit the framework's 1 MB server-action body limit.)
 */
export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await authorized(req))) return json({ error: "unauthorized" }, 401);
  const { id } = await context.params;
  const verse = await getVerse(id);
  if (!verse) return json({ error: "الآية مش موجودة." }, 404);

  const fileName = decodeURIComponent(req.headers.get("x-file-name") || "");
  const ext = audioExtension(req.headers.get("content-type") || "", fileName);
  if (!ext) return json({ error: "الملف ده مش ملف صوت معروف." }, 415);
  const data = await readBody(req, MAX_AUDIO_BYTES);
  if (!data) return json({ error: "الملف أكبر من ١٥ ميجا." }, 413);
  if (data.byteLength === 0) return json({ error: "الملف فاضي." }, 400);

  const name = await saveAudio(verse.id, ext, data);
  await setVerseAudio(verse.id, name);
  await removeAudio(verse.audioFile);
  return json({ audioFile: name });
}

export async function DELETE(req: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await authorized(req))) return json({ error: "unauthorized" }, 401);
  const { id } = await context.params;
  const verse = await getVerse(id);
  if (!verse) return json({ error: "الآية مش موجودة." }, 404);
  await setVerseAudio(verse.id, null);
  await removeAudio(verse.audioFile);
  return json({ ok: true });
}
