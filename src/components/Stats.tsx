"use client";

import { motion } from "framer-motion";
import AnimatedCounter from "./AnimatedCounter";

const STATS = [
  { value: 9, suffix: "+", label: "سنوات خبرة" },
  { value: 1200, suffix: "+", label: "عميل سعيد" },
  { value: 350, suffix: "+", label: "قاعة تم تنسيقها" },
  { value: 98, suffix: "%", label: "نسبة رضا العملاء" },
];

export default function Stats() {
  return (
    <section className="relative bg-cream-soft py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-6 sm:px-8">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {STATS.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="flex flex-col items-center text-center"
            >
              <span className="font-cairo text-4xl font-black text-rose sm:text-5xl">
                <AnimatedCounter value={s.value} suffix={s.suffix} />
              </span>
              <span className="mt-2 text-sm font-medium text-ink/60 sm:text-base">
                {s.label}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
