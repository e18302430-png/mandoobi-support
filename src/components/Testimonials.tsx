"use client";

import { useEffect, useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Star, Quote, ChevronLeft, ChevronRight } from "lucide-react";

const TESTIMONIALS = [
  {
    name: "أم عبدالله",
    role: "عروس ٢٠٢٥",
    text: "تنسيق القاعة كان فوق الخيال! كل التفاصيل من الكوش لطاولات الضيوف عكست ذوق راقي جدًا. تعامل راقي والتزام بالمواعيد.",
  },
  {
    name: "سارة العلي",
    role: "عميلة دائمة",
    text: "أطلب باقات الورد لكل مناسبة عندي من هذا المحل. الورد دايمًا طازج والتصاميم مبتكرة ومختلفة عن أي مكان ثاني في القطيف.",
  },
  {
    name: "منى الشيخ",
    role: "حفل خطوبة",
    text: "نسقوا حفل خطوبتي بأقل من أسبوع وطلعت النتيجة أحلى من توقعاتي. أنصح فيهم بشدة لكل عروس تبي شي مميز وفخم.",
  },
  {
    name: "فاطمة الناصر",
    role: "مناسبة تخرج",
    text: "بوكس الورد اللي طلبته لتخرج بنتي كان رائع، والتوصيل كان في وقته بالظبط. تعامل احترافي من أول اتصال.",
  },
];

export default function Testimonials() {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  const next = useCallback(() => {
    setDirection(1);
    setIndex((i) => (i + 1) % TESTIMONIALS.length);
  }, []);

  const prev = () => {
    setDirection(-1);
    setIndex((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  };

  useEffect(() => {
    const t = setInterval(next, 6000);
    return () => clearInterval(t);
  }, [next]);

  const current = TESTIMONIALS[index];

  return (
    <section id="testimonials" className="relative overflow-hidden bg-rose-light/30 py-24 sm:py-32">
      <Quote
        className="absolute -top-6 right-10 h-40 w-40 text-rose/10 sm:h-56 sm:w-56"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-3xl px-6 text-center sm:px-8">
        <span className="font-cairo text-sm font-bold uppercase tracking-widest text-rose">
          آراء العملاء
        </span>
        <h2 className="mt-3 font-cairo text-3xl font-extrabold text-green-dark sm:text-4xl">
          كلماتهم أجمل هدية لنا
        </h2>

        <div className="relative mt-14 min-h-[260px] sm:min-h-[220px]">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={index}
              custom={direction}
              initial={{ opacity: 0, x: direction * 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -40 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              className="rounded-3xl bg-white/80 p-8 shadow-xl shadow-rose/10 backdrop-blur-sm sm:p-10"
            >
              <div className="flex justify-center gap-1 text-gold">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={18} fill="currentColor" strokeWidth={0} />
                ))}
              </div>
              <p className="mt-5 text-lg leading-relaxed text-ink/75">
                “{current.text}”
              </p>
              <div className="mt-6">
                <p className="font-cairo font-bold text-green-dark">{current.name}</p>
                <p className="text-sm text-ink/50">{current.role}</p>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="mt-8 flex items-center justify-center gap-4">
          <button
            onClick={prev}
            aria-label="السابق"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-green-dark shadow-md transition-transform hover:scale-110"
          >
            <ChevronRight size={20} />
          </button>
          <div className="flex gap-2">
            {TESTIMONIALS.map((_, i) => (
              <button
                key={i}
                onClick={() => {
                  setDirection(i > index ? 1 : -1);
                  setIndex(i);
                }}
                aria-label={`الشهادة ${i + 1}`}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  i === index ? "w-7 bg-rose" : "w-2.5 bg-rose/30"
                }`}
              />
            ))}
          </div>
          <button
            onClick={next}
            aria-label="التالي"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-green-dark shadow-md transition-transform hover:scale-110"
          >
            <ChevronLeft size={20} />
          </button>
        </div>
      </div>
    </section>
  );
}
