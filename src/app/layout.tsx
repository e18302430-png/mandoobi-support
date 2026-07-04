import type { Metadata } from "next";
import { Cairo, Tajawal } from "next/font/google";
import "./globals.css";

const cairo = Cairo({
  variable: "--font-cairo",
  subsets: ["arabic", "latin"],
  weight: ["500", "600", "700", "800", "900"],
});

const tajawal = Tajawal({
  variable: "--font-tajawal",
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "700"],
});

export const metadata: Metadata = {
  title: "أزهار القطيف | ورد وتنسيق قاعات أفراح",
  description:
    "محل أزهار القطيف لبيع باقات الورد الفاخرة وتنظيم وتنسيق قاعات الأفراح في القطيف والمنطقة الشرقية.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className={`${cairo.variable} ${tajawal.variable} scroll-smooth overflow-x-hidden`}
    >
      <body className="min-h-full flex flex-col antialiased bg-[var(--color-cream)] text-[var(--color-ink)] font-tajawal overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
