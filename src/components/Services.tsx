"use client";

import { motion } from "framer-motion";
import { Flower2, Building2, Gift, Truck, Sparkle, HeartHandshake } from "lucide-react";

const SERVICES = [
  {
    icon: Flower2,
    title: "باقات ورد فاخرة",
    desc: "باقات مصممة يدويًا لكل مناسبة، بأجود أنواع الورد الطازج المستورد والمحلي.",
  },
  {
    icon: Building2,
    title: "تنسيق قاعات الأفراح",
    desc: "تصميم متكامل لقاعة العرس من الكوش إلى مسرح العروسين وطاولات الضيوف.",
  },
  {
    icon: HeartHandshake,
    title: "تنسيق الخطوبة والملكة",
    desc: "لمسات أنيقة تناسب حفل الخطوبة أو عقد القران بأسلوب عصري راقٍ.",
  },
  {
    icon: Gift,
    title: "ورد المناسبات الخاصة",
    desc: "تخرج، عيد ميلاد، تهنئة أو عزاء.. نصمم الباقة المناسبة لكل شعور.",
  },
  {
    icon: Sparkle,
    title: "كوش وديكورات فاخرة",
    desc: "أقواس ورد وكوش بتصاميم مبتكرة تضفي فخامة على أي حفل.",
  },
  {
    icon: Truck,
    title: "توصيل سريع",
    desc: "توصيل يومي داخل القطيف وكافة مناطق الشرقية بعناية تحافظ على نضارة الورد.",
  },
];

export default function Services() {
  return (
    <section id="services" className="relative overflow-hidden bg-green-dark py-24 sm:py-32">
      <div className="absolute inset-0 opacity-[0.06]" aria-hidden="true">
        <div className="h-full w-full bg-[radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] bg-[size:28px_28px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-6 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="font-cairo text-sm font-bold uppercase tracking-widest text-gold-light">
            خدماتنا
          </span>
          <h2 className="mt-3 font-cairo text-3xl font-extrabold text-white sm:text-4xl">
            كل ما تحتاجينه لمناسبة لا تُنسى
          </h2>
          <p className="mt-4 text-lg text-white/70">
            من باقة صغيرة تحمل معنى كبير، إلى قاعة أفراح متكاملة التنسيق
          </p>
        </motion.div>

        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SERVICES.map((s, i) => (
            <motion.div
              key={s.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, delay: (i % 3) * 0.12 }}
              whileHover={{ y: -8 }}
              className="group relative overflow-hidden rounded-3xl bg-white/[0.06] p-8 ring-1 ring-white/10 backdrop-blur-sm transition-colors hover:bg-white/[0.1]"
            >
              <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-rose/20 blur-2xl transition-all duration-500 group-hover:bg-rose/40" />
              <span className="relative mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-rose to-rose-dark text-white shadow-lg shadow-rose/20 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">
                <s.icon size={26} />
              </span>
              <h3 className="relative font-cairo text-xl font-bold text-white">{s.title}</h3>
              <p className="relative mt-3 text-white/65 leading-relaxed">{s.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
