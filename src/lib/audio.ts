import { mkdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { audioDir } from "./paths";

export const MAX_AUDIO_BYTES = 15 * 1024 * 1024;

export const AUDIO_TYPES: Record<string, string> = {
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  mp4: "audio/mp4",
  aac: "audio/aac",
  ogg: "audio/ogg",
  oga: "audio/ogg",
  opus: "audio/ogg",
  webm: "audio/webm",
  wav: "audio/wav",
};

const FILE_NAME = /^[a-z0-9]+-[0-9]+\.(mp3|m4a|mp4|aac|ogg|oga|opus|webm|wav)$/;

/** Picks a file extension from the upload's MIME type, falling back to its name. */
export function audioExtension(mime: string, fileName: string): string | null {
  const base = mime.split(";")[0].trim().toLowerCase();
  const byMime: Record<string, string> = {
    "audio/mpeg": "mp3",
    "audio/mp3": "mp3",
    "audio/mp4": "m4a",
    "audio/x-m4a": "m4a",
    "audio/m4a": "m4a",
    "video/mp4": "m4a",
    "audio/aac": "aac",
    "audio/ogg": "ogg",
    "audio/opus": "opus",
    "audio/webm": "webm",
    "video/webm": "webm",
    "audio/wav": "wav",
    "audio/x-wav": "wav",
    "audio/wave": "wav",
  };
  if (byMime[base]) return byMime[base];
  const ext = path.extname(fileName).slice(1).toLowerCase();
  return AUDIO_TYPES[ext] ? ext : null;
}

export function isAudioFileName(name: string): boolean {
  return FILE_NAME.test(name);
}

export function audioPath(name: string): string {
  if (!isAudioFileName(name)) throw new Error("Bad audio file name");
  return path.join(audioDir(), name);
}

/** Saves a recording for a verse and returns its new file name. A new name per upload busts caches. */
export async function saveAudio(verseId: string, ext: string, data: Uint8Array): Promise<string> {
  await mkdir(audioDir(), { recursive: true });
  const name = `${verseId}-${Date.now()}.${ext}`;
  await writeFile(audioPath(name), data);
  return name;
}

export async function removeAudio(name: string | null | undefined): Promise<void> {
  if (!name || !isAudioFileName(name)) return;
  await rm(audioPath(name), { force: true });
}

export async function audioSize(name: string): Promise<number | null> {
  try {
    return (await stat(audioPath(name))).size;
  } catch {
    return null;
  }
}

export function audioMime(name: string): string {
  return AUDIO_TYPES[path.extname(name).slice(1)] ?? "application/octet-stream";
}

export function audioUrl(name: string): string {
  return `/audio/${name}`;
}
