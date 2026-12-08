import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { toArabicDigits } from "@/lib/arabic";

export function Pagination({
  page,
  total,
  pageSize,
  href,
}: {
  page: number;
  total: number;
  pageSize: number;
  href: (page: number) => string;
}) {
  const pages = Math.ceil(total / pageSize);
  if (pages <= 1) return null;
  return (
    <nav className="flex items-center justify-center gap-3 mt-8" aria-label="الصفحات">
      {page > 1 ? (
        <Link href={href(page - 1)} className="btn-ghost border-2 border-line">
          <ChevronRight className="size-5" /> اللي قبل
        </Link>
      ) : (
        <span className="w-28" />
      )}
      <span className="text-muted text-sm">
        صفحة {toArabicDigits(page)} من {toArabicDigits(pages)}
      </span>
      {page < pages ? (
        <Link href={href(page + 1)} className="btn-ghost border-2 border-line">
          اللي بعد <ChevronLeft className="size-5" />
        </Link>
      ) : (
        <span className="w-28" />
      )}
    </nav>
  );
}
