"use server";

import { headers } from "next/headers";
import { getClientIp } from "@/lib/rate-limit";
import { submitSuggestion, type SuggestionError } from "@/lib/suggestions";

export type SuggestState = { ok?: boolean; error?: SuggestionError; at?: number };

export async function suggestAction(_prev: SuggestState, form: FormData): Promise<SuggestState> {
  const get = (k: string) => form.get(k)?.toString() ?? "";
  const result = await submitSuggestion({
    name: get("name"),
    text: get("text"),
    reference: get("reference"),
    website: get("website"),
    startedAt: Number(get("startedAt")),
    ip: getClientIp(await headers()),
  });
  return result.ok ? { ok: true, at: Date.now() } : { error: result.error, at: Date.now() };
}
