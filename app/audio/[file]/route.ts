import { open } from "node:fs/promises";
import { audioMime, audioPath, audioSize, isAudioFileName } from "@/lib/audio";

/** Serves a verse recording from DATA_DIR/audio, with Range support (Safari needs it to play). */
export async function GET(req: Request, context: { params: Promise<{ file: string }> }) {
  const { file } = await context.params;
  if (!isAudioFileName(file)) return new Response("Not found", { status: 404 });
  const size = await audioSize(file);
  if (size === null) return new Response("Not found", { status: 404 });

  const headers: Record<string, string> = {
    "Content-Type": audioMime(file),
    "Accept-Ranges": "bytes",
    // File names change on every upload, so a cached copy never goes stale.
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
  };

  let start = 0;
  let end = size - 1;
  let status = 200;
  const range = req.headers.get("range")?.match(/^bytes=(\d*)-(\d*)$/);
  if (range && size > 0) {
    if (range[1]) start = Number(range[1]);
    if (range[2]) end = Math.min(Number(range[2]), size - 1);
    if (!range[1] && range[2]) {
      start = Math.max(0, size - Number(range[2]));
      end = size - 1;
    }
    if (start > end || start >= size) {
      return new Response(null, { status: 416, headers: { ...headers, "Content-Range": `bytes */${size}` } });
    }
    status = 206;
    headers["Content-Range"] = `bytes ${start}-${end}/${size}`;
  }

  const length = size === 0 ? 0 : end - start + 1;
  headers["Content-Length"] = String(length);
  if (req.method === "HEAD" || length === 0) return new Response(null, { status, headers });

  const handle = await open(audioPath(file), "r");
  const buffer = Buffer.alloc(length);
  try {
    await handle.read(buffer, 0, length, start);
  } finally {
    await handle.close();
  }
  return new Response(buffer, { status, headers });
}

export const HEAD = GET;
