import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SuggestForm } from "./suggest-form";

export const metadata = { title: "اقترح آية", description: "عندك آية سهلة تتحفظ؟ اقترحها علينا." };

export default function SuggestPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 pt-10">
        <h1 className="text-4xl sm:text-5xl font-extrabold mb-2">اقترح آية</h1>
        <p className="text-muted text-lg mb-8">
          عندك آية سهلة وحلوة للحفظ ومش لاقيها هنا؟ ابعتها لنا، وهنراجعها ونضيفها بتسجيلها الصوتي.
        </p>
        <SuggestForm />
      </main>
      <SiteFooter />
    </>
  );
}
