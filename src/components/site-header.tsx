import Link from "next/link";
import { LogoMark } from "./logo";
import { SITE_NAME } from "@/lib/site";

const NAV = [
  { href: "/", label: "الآيات" },
  { href: "/books", label: "الأسفار" },
  { href: "/suggest", label: "اقترح آية" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 bg-canvas/85 backdrop-blur border-b border-line">
      <div className="mx-auto max-w-5xl px-4 h-16 flex items-center justify-between gap-3">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <LogoMark className="size-9" />
          <span className="font-display font-extrabold text-2xl text-ink pt-1">{SITE_NAME}</span>
        </Link>
        <nav className="flex items-center gap-1 text-[15px]">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={
                item.href === "/suggest"
                  ? "inline-flex rounded-full px-3 sm:px-4 h-10 items-center font-medium bg-coral-100 text-coral-700 hover:bg-coral-500 hover:text-white transition"
                  : "rounded-full px-3 h-10 inline-flex items-center font-medium text-ink hover:bg-sky-50 transition"
              }
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
