"use client";

import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

/** Search field that updates the list as you type (and still works as a plain form without JS). */
export function SearchBox({ initial = "", action = "/" }: { initial?: string; action?: string }) {
  const router = useRouter();
  const [value, setValue] = useState(initial);
  const [pending, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const q = value.trim();
      startTransition(() => {
        router.replace(q ? `${action}?q=${encodeURIComponent(q)}#verses` : `${action}#verses`, { scroll: false });
      });
    }, 350);
    return () => clearTimeout(timer.current);
  }, [value, action, router]);

  return (
    <form action={action} method="get" role="search" className="relative" onSubmit={(e) => e.preventDefault()}>
      <Search
        className={`absolute right-5 top-1/2 -translate-y-1/2 size-6 ${pending ? "text-sky-500 animate-pulse" : "text-muted"}`}
        aria-hidden="true"
      />
      <input
        name="q"
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="دوّر بكلمة من الآية أو بالشاهد… زي «راعيّ» أو «يو ٣: ١٦»"
        aria-label="دوّر على آية"
        autoComplete="off"
        className="w-full h-16 rounded-full border-2 border-ink bg-surface pr-14 pl-14 text-lg shadow-(--shadow-pop) placeholder:text-muted/70 focus:outline-none focus:border-sky-500 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => setValue("")}
          className="absolute left-4 top-1/2 -translate-y-1/2 icon-btn size-9"
          aria-label="امسح البحث"
        >
          <X className="size-5" />
        </button>
      )}
    </form>
  );
}
