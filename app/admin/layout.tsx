import type { ReactNode } from "react";

export const metadata = { title: "لوحة التحكم", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-dvh bg-[#fbf6ee]">{children}</div>;
}
