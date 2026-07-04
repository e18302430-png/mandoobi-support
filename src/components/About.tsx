"use client";

import { motion } from "framer-motion";
import { Heart, Leaf, Award } from "lucide-react";

const FEATURES = [
  { icon: Leaf, text: "أزهار طازجة تُنتقى يوميًا" },
  { icon: Heart, text: "تصاميم مصنوعة بشغف وحب" },
  { icon: Award, text: "فريق متخصص بتنسيق الأفراح" },
];

export default function About() {
  return (
    <section id="about" className="relative overflow-hidden bg-cream py-24 sm:py-32">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-16 px-6 sm:px-8 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative order-2 flex items-center justify-center lg:order-1"
        >
          <div className="relative aspect-square w-full max-w-md">
            <div className="absolute inset-0 rounded-[45%_55%_60%_40%/50%_40%_60%_50%] bg-gradient-to-br from-rose-light via-cream-soft to-gold-light/50 shadow-inner" />
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
              className="absolute inset-6 flex items-center justify-center"
            >
              {[0, 45, 90, 135, 180, 225, 270, 315].map((angle) => (
                <div
                  key={angle}
                  className="absolute h-full w-full"
                  style={{ transform: `rotate(${angle}deg)` }}
                >
                  <div className="mx-auto h-10 w-6 -translate-y-[calc(50%-2rem)] rounded-[60%_40%_60%_40%] bg-rose/70" />
                </div>
              ))}
            </motion.div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="flex h-28 w-28 items-center justify-center rounded-full bg-white/80 shadow-lg backdrop-blur-sm">
                <span className="font-cairo text-3xl font-black text-rose">+٩</span>
              </div>
            </div>
            <span className="absolute -bottom-2 right-1/2 translate-x-1/2 font-cairo text-sm font-semibold text-green-dark">
              سنوات خبرة
            </span>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -40 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="order-1 lg:order-2"
        >
          <span className="font-cairo text-sm font-bold uppercase tracking-widest text-rose">
            من نحن
          </span>
          <h2 className="mt-3 font-cairo text-3xl font-extrabold leading-snug text-green-dark sm:text-4xl">
            محل أزهار القطيف.. حيث تُروى القصص بلغة الورد
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-ink/70">
            منذ أكثر من تسع سنوات ونحن نُسعد عملاءنا في القطيف والمنطقة الشرقية
            بأجمل باقات الورد وأرقى تنسيقات قاعات الأفراح. نؤمن بأن كل مناسبة
            تستحق لمسة مميزة، لذلك نحرص على اختيار أزهار طازجة يوميًا وتصميم
            كل عمل بعناية فائقة ليعكس ذوقكِ الخاص.
          </p>

          <div className="mt-8 flex flex-col gap-4">
            {FEATURES.map((f, i) => (
              <motion.div
                key={f.text}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.15 }}
                className="flex items-center gap-4 rounded-2xl bg-white/60 px-5 py-4 shadow-sm ring-1 ring-ink/5 transition-transform hover:-translate-y-1 hover:shadow-md"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-rose-light/60 text-rose-dark">
                  <f.icon size={20} />
                </span>
                <span className="font-medium text-ink/80">{f.text}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
