import { AdminShell } from "@/components/admin/admin-shell";
import { ImportForm } from "./import-form";

export const dynamic = "force-dynamic";

export default function ImportPage() {
  return (
    <AdminShell>
      <h1 className="text-3xl font-extrabold mb-2">إضافة آيات كتير مرة واحدة</h1>
      <p className="text-muted mb-6 leading-relaxed">
        الزق الآيات، كل آية في سطر، بشكل من الاتنين دول:
        <br />
        <code className="bg-sky-50 rounded px-1.5">الشاهد | النص</code> أو{" "}
        <code className="bg-sky-50 rounded px-1.5">النص (الشاهد)</code>. الشاهد ممكن يبقى مختصر زي «يو ٣: ١٦» أو «1كو 13: 4-7».
        الآيات المكررة بتتساب لوحدها.
      </p>
      <ImportForm />
    </AdminShell>
  );
}
