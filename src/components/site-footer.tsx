import Link from "next/link";
import { SITE_NAME } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line">
      <div className="mx-auto max-w-5xl px-4 py-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-muted">
        <p>
          {SITE_NAME}: «خَبَّأْتُ كَلاَمَكَ فِي قَلْبِي لِكَيْلاَ أُخْطِئَ إِلَيْكَ» (مزمور ١١٩: ١١)
        </p>
        <nav className="flex gap-4">
          <Link href="/books" className="hover:text-ink">الأسفار</Link>
          <Link href="/suggest" className="hover:text-ink">اقترح آية</Link>
        </nav>
      </div>
    </footer>
  );
}
