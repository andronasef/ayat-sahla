import { redirect } from "next/navigation";
import { LogoMark } from "@/components/logo";
import { isAdmin } from "@/lib/auth/session";
import { sanitizeNext } from "@/lib/auth/session-core";
import { LoginForm } from "./login-form";

export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const next = sanitizeNext((await searchParams).next);
  if (await isAdmin()) redirect(next);
  return (
    <main className="min-h-dvh flex items-center justify-center p-4">
      <div className="card w-full max-w-sm p-8">
        <LogoMark className="size-14 mb-5" />
        <h1 className="text-3xl font-extrabold mb-1">أهلًا بيك</h1>
        <p className="text-muted mb-6">ادخل باسورد لوحة التحكم بتاعة آيات سهلة.</p>
        <LoginForm next={next} />
      </div>
    </main>
  );
}
