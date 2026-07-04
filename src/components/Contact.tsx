"use client";

import { motion } from "framer-motion";
import { MessageCircle, Phone, MapPin, Clock } from "lucide-react";
import InstagramIcon from "./icons/InstagramIcon";

const CONTACT_ITEMS = [
  { icon: Phone, label: "اتصال مباشر", value: "٠٥٠٠ ٠٠٠ ٠٠٠", href: "tel:+966500000000" },
  {
    icon: MessageCircle,
    label: "واتساب",
    value: "راسلينا الآن",
    href: "https://wa.me/966500000000",
  },
  {
    icon: InstagramIcon,
    label: "إنستغرام",
    value: "azhar_qatif",
    href: "https://instagram.com/azhar_qatif",
  },
  { icon: MapPin, label: "الموقع", value: "القطيف، المنطقة الشرقية", href: "#" },
  { icon: Clock, label: "ساعات العمل", value: "يوميًا ٩ صباحًا - ١١ مساءً", href: "#" },
];

export default function Contact() {
  return (
    <section id="contact" className="relative overflow-hidden bg-green-dark py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-6 sm:px-8 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
        >
          <span className="font-cairo text-sm font-bold uppercase tracking-widest text-gold-light">
            تواصل معنا
          </span>
          <h2 className="mt-3 font-cairo text-3xl font-extrabold text-white sm:text-4xl">
            جاهزين نصمم مناسبتك القادمة
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-white/70">
            تواصلي معنا الآن لحجز موعد استشارة مجانية، أو لمعرفة تفاصيل باقات
            الورد وخدمات تنسيق القاعات المتاحة لديكِ.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {CONTACT_ITEMS.map((c, i) => (
              <motion.a
                key={c.label}
                href={c.href}
                target={c.href.startsWith("http") ? "_blank" : undefined}
                rel={c.href.startsWith("http") ? "noopener noreferrer" : undefined}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="flex items-center gap-4 rounded-2xl bg-white/[0.07] px-5 py-4 ring-1 ring-white/10 transition-colors hover:bg-white/[0.12]"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose/90 text-white">
                  <c.icon size={19} />
                </span>
                <span className="flex flex-col">
                  <span className="text-xs text-white/50">{c.label}</span>
                  <span className="font-semibold text-white">{c.value}</span>
                </span>
              </motion.a>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="overflow-hidden rounded-3xl ring-1 ring-white/10"
        >
          <iframe
            title="موقعنا في القطيف"
            src="https://www.google.com/maps?q=القطيف، المنطقة الشرقية&output=embed"
            className="h-72 w-full grayscale-[40%] sm:h-full sm:min-h-[380px]"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </motion.div>
      </div>
    </section>
  );
}
