"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { checkPassword, getAdminKey, getSessionSecret, sanitizeNext } from "@/lib/auth/session-core";
import { endSession, requireAdmin, startSession } from "@/lib/auth/session";
import { getClientIp } from "@/lib/rate-limit";
import { createVerse, deleteVerse, updateVerse, type VerseInputError } from "@/lib/verses";
import { deleteSuggestion, getSuggestion, setSuggestionStatus } from "@/lib/suggestions";
import { removeAudio } from "@/lib/audio";

export type LoginState = { error?: string };

export async function loginAction(_prev: LoginState, form: FormData): Promise<LoginState> {
  const key = getAdminKey();
  if (!key) return { error: "لوحة التحكم مش متظبطة: حط ADMIN_KEY على السيرفر." };
  try {
    getSessionSecret();
  } catch {
    return { error: "السيرفر محتاج APP_SECRET طوله ٣٢ حرف على الأقل." };
  }
  const result = await checkPassword(form.get("password")?.toString() ?? "", key, getClientIp(await headers()));
  if (result === "rate_limited") return { error: "محاولات كتير. استنى دقيقة وجرّب تاني." };
  if (result === "invalid") return { error: "الباسورد غلط." };
  await startSession();
  redirect(sanitizeNext(form.get("next")?.toString()));
}

export async function logoutAction() {
  await endSession();
  redirect("/admin/login");
}

export type VerseFormState = { error?: VerseInputError | "missing"; savedAt?: number };

function readVerseForm(form: FormData) {
  const n = (k: string) => {
    const v = form.get(k)?.toString().trim() ?? "";
    return v === "" ? null : Number(v.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660)));
  };
  return {
    book: form.get("book")?.toString() ?? "",
    chapter: n("chapter") ?? NaN,
    verseStart: n("verseStart") ?? NaN,
    verseEnd: n("verseEnd"),
    text: form.get("text")?.toString() ?? "",
  };
}

export async function createVerseAction(_prev: VerseFormState, form: FormData): Promise<VerseFormState> {
  await requireAdmin();
  const result = await createVerse(readVerseForm(form));
  if ("error" in result) return { error: result.error };

  const suggestionId = form.get("suggestionId")?.toString();
  if (suggestionId && (await getSuggestion(suggestionId))) {
    await setSuggestionStatus(suggestionId, "approved", result.id);
  }
  revalidatePath("/");
  redirect(`/admin/verses/${result.id}?created=1`);
}

export async function updateVerseAction(_prev: VerseFormState, form: FormData): Promise<VerseFormState> {
  await requireAdmin();
  const id = form.get("id")?.toString() ?? "";
  const result = await updateVerse(id, readVerseForm(form));
  if ("error" in result) return { error: result.error };
  revalidatePath("/");
  return { savedAt: Date.now() };
}

export async function deleteVerseAction(form: FormData) {
  await requireAdmin();
  const removed = await deleteVerse(form.get("id")?.toString() ?? "");
  await removeAudio(removed?.audioFile);
  revalidatePath("/");
  redirect("/admin?deleted=1");
}

export async function rejectSuggestionAction(form: FormData) {
  await requireAdmin();
  await setSuggestionStatus(form.get("id")?.toString() ?? "", "rejected");
  revalidatePath("/admin/suggestions");
}

export async function restoreSuggestionAction(form: FormData) {
  await requireAdmin();
  await setSuggestionStatus(form.get("id")?.toString() ?? "", "pending");
  revalidatePath("/admin/suggestions");
}

export async function deleteSuggestionAction(form: FormData) {
  await requireAdmin();
  await deleteSuggestion(form.get("id")?.toString() ?? "");
  revalidatePath("/admin/suggestions");
}

export type ImportState = {
  added?: number;
  skipped?: { line: number; raw: string; reason: string }[];
};

const IMPORT_REASONS: Record<string, string> = {
  noref: "مش قادر أقرا الشاهد",
  book: "السفر مش معروف",
  chapter: "رقم الأصحاح غلط",
  verse: "رقم العدد غلط",
  text: "مفيش نص",
  duplicate: "موجودة قبل كده",
};

export async function importVersesAction(_prev: ImportState, form: FormData): Promise<ImportState> {
  await requireAdmin();
  const { parseImport } = await import("@/lib/import");
  const rows = parseImport(form.get("lines")?.toString() ?? "").slice(0, 5000);
  let added = 0;
  const skipped: NonNullable<ImportState["skipped"]> = [];
  for (const row of rows) {
    if (!row.ref) {
      skipped.push({ line: row.line, raw: row.raw, reason: IMPORT_REASONS.noref });
      continue;
    }
    const result = await createVerse({ ...row.ref, text: row.text });
    if ("error" in result) skipped.push({ line: row.line, raw: row.raw, reason: IMPORT_REASONS[result.error] });
    else added++;
  }
  revalidatePath("/");
  return { added, skipped };
}
