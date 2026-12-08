import Link from "next/link";
import { Mic, MicOff, Pencil, Search } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { Pagination } from "@/components/pagination";
import { listVerses, totalVerses } from "@/lib/verses";
import { formatReference } from "@/lib/reference";
import { toArabicDigits } from "@/lib/arabic";
import { getDb } from "@/db";
import { verses } from "@/db/schema";
import { count, isNull } from "drizzle-orm";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<Record<string, string | undefined>> };

export default async function AdminHome({ searchParams }: Props) {
  const sp = await searchParams;
  const q = sp.q?.slice(0, 100) ?? "";
  const page = Math.max(1, Number(sp.page) || 1);
  const order = sp.order === "bible" ? "bible" : "newest";
  const pageSize = 50;
  const [{ items, total }, all, [{ missing }]] = await Promise.all([
    listVerses({ query: q, page, pageSize, order }),
    totalVerses(),
    getDb().select({ missing: count() }).from(verses).where(isNull(verses.audioFile)),
  ]);
  const href = (p: number) => `/admin?${new URLSearchParams({ ...(q ? { q } : {}), order, page: String(p) })}`;

  return (
    <AdminShell>
      {sp.deleted && <p className="rounded-2xl bg-leaf-100 text-leaf-700 px-4 py-3 mb-6">الآية اتمسحت.</p>}

      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="card p-5">
          <p className="text-muted text-sm">كل الآيات</p>
          <p className="font-display text-4xl font-extrabold">{toArabicDigits(all)}</p>
        </div>
        <div className="card p-5">
          <p className="text-muted text-sm">من غير تسجيل صوتي</p>
          <p className="font-display text-4xl font-extrabold text-coral-500">{toArabicDigits(missing)}</p>
        </div>
      </div>

      <form className="flex flex-wrap gap-3 mb-6" action="/admin">
        <div className="relative flex-1 min-w-60">
          <Search className="absolute right-4 top-1/2 -translate-y-1/2 size-5 text-muted" />
          <input name="q" defaultValue={q} placeholder="دوّر بكلمة أو بالشاهد" className="input pr-11" />
        </div>
        <select name="order" defaultValue={order} className="input w-auto">
          <option value="newest">الأحدث الأول</option>
          <option value="bible">بترتيب الكتاب</option>
        </select>
        <button className="btn-primary">دوّر</button>
      </form>

      <div className="card divide-y divide-line overflow-hidden">
        {items.length === 0 && <p className="p-8 text-center text-muted">مفيش آيات{q ? " بالكلمة دي" : " لسه"}.</p>}
        {items.map((v) => (
          <Link key={v.id} href={`/admin/verses/${v.id}`} className="flex items-center gap-4 p-4 hover:bg-sky-50/60 transition">
            <span title={v.audioFile ? "فيها تسجيل" : "من غير تسجيل"} className={v.audioFile ? "text-leaf-500" : "text-coral-500"}>
              {v.audioFile ? <Mic className="size-5" /> : <MicOff className="size-5" />}
            </span>
            <span className="w-44 shrink-0 font-semibold text-sky-700">{formatReference(v)}</span>
            <span className="flex-1 truncate font-verse text-lg">{v.text}</span>
            <Pencil className="size-4 text-muted shrink-0" />
          </Link>
        ))}
      </div>
      <Pagination page={page} total={total} pageSize={pageSize} href={href} />
    </AdminShell>
  );
}
