import Link from "next/link";
import { SiteHeader } from "@/components/site-header";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-xl px-4 py-24 text-center">
        <p className="font-display text-7xl font-extrabold text-sun-400 mb-4">٤٠٤</p>
        <h1 className="text-3xl font-extrabold mb-3">الصفحة دي مش موجودة</h1>
        <p className="text-muted mb-8">«اُطْلُبُوا تَجِدُوا» (متى ٧: ٧)، بس مش هنا 🙂</p>
        <Link href="/" className="btn-sun">ارجع للآيات</Link>
      </main>
    </>
  );
}
