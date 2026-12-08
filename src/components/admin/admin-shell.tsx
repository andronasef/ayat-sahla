import Link from "next/link";
import type { ReactNode } from "react";
import { LogOut, MessageSquareHeart, Plus, BookOpen, ExternalLink, ListPlus } from "lucide-react";
import { LogoMark } from "@/components/logo";
import { logoutAction } from "@/actions/admin";
import { pendingCount } from "@/lib/suggestions";
import { toArabicDigits } from "@/lib/arabic";

export async function AdminShell({ children }: { children: ReactNode }) {
  const pending = await pendingCount();
  return (
    <>
      <header className="bg-ink text-white">
        <div className="mx-auto max-w-5xl px-4 h-16 flex items-center gap-2">
          <Link href="/admin" className="flex items-center gap-2 me-auto">
            <LogoMark className="size-8" />
            <span className="font-display font-extrabold text-xl pt-1">لوحة التحكم</span>
          </Link>
          <Link href="/admin" className="rounded-full px-3 h-9 inline-flex items-center gap-1.5 hover:bg-white/10">
            <BookOpen className="size-4" /> <span className="hidden sm:inline">الآيات</span>
          </Link>
          <Link href="/admin/suggestions" className="rounded-full px-3 h-9 inline-flex items-center gap-1.5 hover:bg-white/10">
            <MessageSquareHeart className="size-4" /> <span className="hidden sm:inline">الاقتراحات</span>
            {pending > 0 && (
              <span className="rounded-full bg-coral-500 text-white text-xs px-2 py-0.5">{toArabicDigits(pending)}</span>
            )}
          </Link>
          <Link href="/admin/import" className="rounded-full px-3 h-9 inline-flex items-center gap-1.5 hover:bg-white/10">
            <ListPlus className="size-4" /> <span className="hidden sm:inline">استيراد</span>
          </Link>
          <Link href="/admin/verses/new" className="rounded-full px-3 h-9 inline-flex items-center gap-1.5 bg-sun-400 text-ink font-medium">
            <Plus className="size-4" /> <span className="hidden sm:inline">آية جديدة</span>
          </Link>
          <Link href="/" target="_blank" className="rounded-full size-9 inline-flex items-center justify-center hover:bg-white/10" title="افتح الموقع">
            <ExternalLink className="size-4" />
          </Link>
          <form action={logoutAction}>
            <button className="rounded-full size-9 inline-flex items-center justify-center hover:bg-white/10 cursor-pointer" title="خروج">
              <LogOut className="size-4 -scale-x-100" />
            </button>
          </form>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
    </>
  );
}
