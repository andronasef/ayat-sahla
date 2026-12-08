import { normalizeArabic, searchTokens } from "./arabic";

/**
 * Splits `text` into plain and matched parts for the search words in `query`,
 * matching the way search does (diacritics and letter variants ignored).
 */
export function highlightParts(text: string, query: string | undefined): { text: string; match: boolean }[] {
  const tokens = query ? searchTokens(query).filter((t) => t.length >= 2) : [];
  if (tokens.length === 0) return [{ text, match: false }];

  // Fold one character at a time, remembering where each folded char came from.
  let folded = "";
  const origin: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const f = normalizeArabic(text[i]) || (/\s/.test(text[i]) ? " " : "");
    for (const ch of f) {
      folded += ch;
      origin.push(i);
    }
  }

  const marks = new Array<boolean>(text.length).fill(false);
  for (const token of tokens) {
    let from = 0;
    for (let at = folded.indexOf(token, from); at !== -1; at = folded.indexOf(token, from)) {
      const start = origin[at];
      const end = origin[at + token.length - 1];
      for (let i = start; i <= end; i++) marks[i] = true;
      // Keep the diacritics that follow the last matched letter inside the mark.
      for (let i = end + 1; i < text.length && marks[i] === false && !normalizeArabic(text[i]) && !/\s/.test(text[i]); i++) {
        marks[i] = true;
      }
      from = at + token.length;
    }
  }

  const parts: { text: string; match: boolean }[] = [];
  for (let i = 0; i < text.length; i++) {
    const last = parts[parts.length - 1];
    if (last && last.match === marks[i]) last.text += text[i];
    else parts.push({ text: text[i], match: marks[i] });
  }
  return parts;
}
