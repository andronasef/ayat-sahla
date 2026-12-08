import path from "node:path";

/** Folder that holds the database and the audio files (a Docker volume in production). */
export function dataDir(): string {
  return path.resolve(process.env.DATA_DIR || "./data");
}

export function audioDir(): string {
  return path.join(dataDir(), "audio");
}
