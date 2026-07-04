"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import FlowerEmblem from "./FlowerEmblem";

const CATEGORIES = ["الكل", "باقات الورد", "تنسيق القاعات", "المناسبات الخاصة"] as const;

type Category = (typeof CATEGORIES)[number];

const ITEMS: { id: number; title: string; category: Category; gradient: string }[] = [
  { id: 1, title: "باقة عروس كلاسيكية", category: "باقات الورد", gradient: "from-rose to-rose-dark" },
  { id: 2, title: "كوش قاعة زفاف ملكي", category: "تنسيق القاعات", gradient: "from-green to-green-dark" },
  { id: 3, title: "تنسيق حفل خطوبة", category: "المناسبات الخاصة", gradient: "from-gold to-gold-light" },
  { id: 4, title: "باقة تهنئة فاخرة", category: "باقات الورد", gradient: "from-rose-dark to-green-dark" },
  { id: 5, title: "مسرح عروسين", category: "تنسيق القاعات", gradient: "from-rose to-gold" },
  { id: 6, title: "بوكس ورد للتخرج", category: "المناسبات الخاصة", gradient: "from-green-dark to-rose-dark" },
  { id: 7, title: "أقواس ورد للمدخل", category: "تنسيق القاعات", gradient: "from-gold-light to-rose" },
  { id: 8, title: "باقة استقبال مولود", category: "باقات الورد", gradient: "from-rose-light to-rose-dark" },
  { id: 9, title: "طاولات ضيافة العروس", category: "تنسيق القاعات", gradient: "from-green to-gold" },
];

export default function Gallery() {
  const [active, setActive] = useState<Category>("الكل");

  const filtered =
    active === "الكل" ? ITEMS : ITEMS.filter((i) => i.category === active);

  return (
    <section id="gallery" className="relative bg-cream py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="font-cairo text-sm font-bold uppercase tracking-widest text-rose">
            معرض الأعمال
          </span>
          <h2 className="mt-3 font-cairo text-3xl font-extrabold text-green-dark sm:text-4xl">
            لحظات صنعناها بحب
          </h2>
        </motion.div>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActive(cat)}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition-all duration-300 ${
                active === cat
                  ? "bg-rose text-white shadow-md shadow-rose/30"
                  : "bg-white text-ink/60 ring-1 ring-ink/10 hover:text-rose-dark"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <motion.div
          layout
          className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((item) => (
              <motion.div
                layout
                key={item.id}
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.4 }}
                whileHover={{ y: -6 }}
                className={`group relative aspect-[4/5] overflow-hidden rounded-3xl bg-gradient-to-br ${item.gradient} shadow-lg`}
              >
                <div className="absolute inset-0 flex items-center justify-center opacity-20 transition-transform duration-700 group-hover:scale-125">
                  <FlowerEmblem className="h-32 w-32 text-white" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                <div className="absolute inset-x-0 bottom-0 translate-y-3 p-5 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  <span className="text-xs font-semibold uppercase tracking-wide text-gold-light">
                    {item.category}
                  </span>
                  <h3 className="mt-1 font-cairo text-lg font-bold text-white">
                    {item.title}
                  </h3>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        <p className="mx-auto mt-8 max-w-lg text-center text-sm text-ink/45">
          * الصور التوضيحية أعلاه أماكن مخصصة لصور أعمالكم الحقيقية — يسهل
          استبدالها بصور فعلية من محل الورد والحفلات.
        </p>
      </div>
    </section>
  );
}
