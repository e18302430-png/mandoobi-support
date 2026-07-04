import { MessageCircle, Phone } from "lucide-react";
import FlowerEmblem from "./FlowerEmblem";
import InstagramIcon from "./icons/InstagramIcon";

const LINKS = [
  { href: "#home", label: "الرئيسية" },
  { href: "#about", label: "من نحن" },
  { href: "#services", label: "خدماتنا" },
  { href: "#gallery", label: "معرض الأعمال" },
  { href: "#contact", label: "تواصل معنا" },
];

const SOCIALS = [
  { icon: MessageCircle, href: "https://wa.me/966500000000" },
  { icon: InstagramIcon, href: "https://instagram.com/azhar_qatif" },
  { icon: Phone, href: "tel:+966500000000" },
];

export default function Footer() {
  return (
    <footer className="bg-[#22322a] py-14 text-white/70">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-8 px-6 sm:px-8 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex flex-col items-center gap-3 lg:items-start">
          <div className="flex items-center gap-2">
            <FlowerEmblem className="h-8 w-8 text-rose" />
            <span className="font-cairo text-xl font-extrabold text-white">
              أزهار القطيف
            </span>
          </div>
          <p className="max-w-xs text-center text-sm lg:text-right">
            ورود فاخرة وتنسيق قاعات أفراح في القطيف والمنطقة الشرقية
          </p>
        </div>

        <nav className="flex flex-wrap justify-center gap-6">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="text-sm transition-colors hover:text-rose-light">
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex gap-3">
          {SOCIALS.map((s, i) => (
            <a
              key={i}
              href={s.href}
              target={s.href.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-rose"
            >
              <s.icon size={17} />
            </a>
          ))}
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-7xl border-t border-white/10 px-6 pt-6 text-center text-xs text-white/40 sm:px-8">
        © {new Date().getFullYear()} أزهار القطيف. جميع الحقوق محفوظة.
      </div>
    </footer>
  );
}
