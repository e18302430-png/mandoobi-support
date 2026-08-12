import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-background px-6 py-16">
      <div className="w-full max-w-xl text-center">
        <div className="mb-2 text-sm font-bold tracking-wide text-nabd-gold">
          مرفوع إلى مقام
        </div>
        <h1 className="mb-1 text-6xl font-extrabold text-nabd-teal">نَبْض</h1>
        <p className="mb-10 text-lg text-foreground/70">
          منظومة الرصد البلدي الآلي بالذكاء الاصطناعي
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/worker"
            className="group rounded-2xl border border-border bg-card p-6 text-right shadow-sm transition hover:border-nabd-teal hover:shadow-md"
          >
            <div className="mb-2 text-3xl">📷</div>
            <div className="text-lg font-bold text-nabd-teal">تطبيق العامل</div>
            <div className="mt-1 text-sm text-foreground/60">
              ابدأ جولة رصد ميدانية — الكاميرا تعمل تلقائياً
            </div>
          </Link>

          <Link
            href="/supervisor"
            className="group rounded-2xl border border-border bg-card p-6 text-right shadow-sm transition hover:border-nabd-teal hover:shadow-md"
          >
            <div className="mb-2 text-3xl">🖥️</div>
            <div className="text-lg font-bold text-nabd-teal">لوحة المشرف</div>
            <div className="mt-1 text-sm text-foreground/60">
              صندوق البلاغات الواردة — اعتماد أو رفض
            </div>
          </Link>
        </div>
      </div>
    </main>
  );
}
