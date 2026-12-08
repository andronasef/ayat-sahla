import { and, count, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { suggestions, type Suggestion } from "@/db/schema";
import { createId } from "./id";
import { hit } from "./rate-limit";

export type SuggestionStatus = "pending" | "approved" | "rejected";

export interface SuggestionInput {
  name: string;
  text: string;
  reference: string;
  /** Hidden field real people never fill in. */
  website: string;
  /** When the form was rendered (ms); bots post instantly. */
  startedAt: number;
  ip: string;
}

export type SuggestionError = "name" | "text" | "reference" | "spam" | "rate_limited" | "full";

const LIMITS = {
  perIp: { maxRequests: 5, windowMs: 60 * 60_000 },
  global: { maxRequests: 200, windowMs: 60 * 60_000 },
};
/** Stop accepting once this many are waiting, so a flood can't fill the disk. */
const MAX_PENDING = 2000;
const LINK = /(https?:\/\/|www\.|\.com\b|\.net\b|\.org\b|t\.me\/)/i;

export async function submitSuggestion(
  input: SuggestionInput,
  now = Date.now()
): Promise<{ ok: true } | { ok: false; error: SuggestionError }> {
  const name = input.name.trim().replace(/\s+/g, " ");
  const text = input.text.trim();
  const reference = input.reference.trim().replace(/\s+/g, " ");

  // Bots: filled the hidden field, or submitted faster than a person can type.
  // Answer as if it worked so they don't learn what tripped them.
  const tooFast = !Number.isFinite(input.startedAt) || now - input.startedAt < 3000;
  if (input.website || tooFast) return { ok: true };

  if (name.length < 2 || name.length > 60) return { ok: false, error: "name" };
  if (text.length < 5 || text.length > 1500) return { ok: false, error: "text" };
  if (reference.length > 80) return { ok: false, error: "reference" };
  if (LINK.test(name) || LINK.test(text) || LINK.test(reference)) return { ok: false, error: "spam" };

  if (!hit("suggest:" + input.ip, LIMITS.perIp) || !hit("suggest:*", LIMITS.global)) {
    return { ok: false, error: "rate_limited" };
  }

  const db = getDb();
  const [{ pending }] = await db
    .select({ pending: count() })
    .from(suggestions)
    .where(eq(suggestions.status, "pending"));
  if (pending >= MAX_PENDING) return { ok: false, error: "full" };

  // Same text sent twice: keep one.
  const [dupe] = await db
    .select({ id: suggestions.id })
    .from(suggestions)
    .where(and(eq(suggestions.text, text), eq(suggestions.status, "pending")))
    .limit(1);
  if (dupe) return { ok: true };

  await db.insert(suggestions).values({
    id: createId(),
    name,
    text,
    reference: reference || null,
    status: "pending",
    createdAt: now,
  });
  return { ok: true };
}

export async function listSuggestions(status: SuggestionStatus): Promise<Suggestion[]> {
  return getDb()
    .select()
    .from(suggestions)
    .where(eq(suggestions.status, status))
    .orderBy(desc(suggestions.createdAt))
    .limit(300);
}

export async function getSuggestion(id: string): Promise<Suggestion | undefined> {
  const [row] = await getDb().select().from(suggestions).where(eq(suggestions.id, id)).limit(1);
  return row;
}

export async function pendingCount(): Promise<number> {
  const [{ n }] = await getDb()
    .select({ n: count() })
    .from(suggestions)
    .where(eq(suggestions.status, "pending"));
  return n;
}

export async function setSuggestionStatus(id: string, status: SuggestionStatus, verseId?: string) {
  await getDb()
    .update(suggestions)
    .set({ status, verseId: verseId ?? null })
    .where(eq(suggestions.id, id));
}

export async function deleteSuggestion(id: string) {
  await getDb().delete(suggestions).where(eq(suggestions.id, id));
}
