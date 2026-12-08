import { parseReference, type ParsedReference } from "./reference";

export interface ImportLine {
  line: number;
  raw: string;
  ref: ParsedReference | null;
  text: string;
}

/**
 * Reads pasted verses, one per line, in either shape:
 *   يوحنا 3: 16 | لأنه هكذا أحب الله العالم…
 *   لأنه هكذا أحب الله العالم… (يوحنا 3: 16)
 * Blank lines are skipped.
 */
export function parseImport(input: string): ImportLine[] {
  const out: ImportLine[] = [];
  input.split(/\r?\n/).forEach((rawLine, i) => {
    const raw = rawLine.trim();
    if (!raw) return;
    let refText = "";
    let text = "";
    const bar = raw.match(/^([^|]+)\|(.+)$/);
    const paren = raw.match(/^(.+?)\s*[(（]([^()（）]+)[)）]\s*\.?$/);
    if (bar) {
      refText = bar[1];
      text = bar[2];
    } else if (paren) {
      text = paren[1];
      refText = paren[2];
    }
    text = text.trim().replace(/^[«"]+|[»"]+$/g, "").trim();
    out.push({ line: i + 1, raw, ref: refText ? parseReference(refText) : null, text });
  });
  return out;
}
