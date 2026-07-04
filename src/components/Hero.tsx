"use client";

import { motion } from "framer-motion";
import { MessageCircle, ChevronDown, Sparkles } from "lucide-react";
import FloatingPetals from "./FloatingPetals";
import FlowerEmblem from "./FlowerEmblem";

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.15, delayChildren: 0.2 },
  },
};

const item = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: "easeOut" as const } },
};

export default function Hero() {
  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center overflow-hidden bg-gradient-to-b from-rose-light/50 via-cream to-cream pt-28 pb-16"
    >
      <div
        className="animate-blob absolute -top-32 -right-24 h-96 w-96 rounded-full bg-rose-light/60 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="animate-blob absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-green/20 blur-3xl"
        style={{ animationDelay: "3s" }}
        aria-hidden="true"
      />
      <div
        className="animate-blob absolute top-1/3 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-gold-light/30 blur-3xl"
        style={{ animationDelay: "6s" }}
        aria-hidden="true"
      />

      <FloatingPetals />

      <div className="relative mx-auto flex max-w-7xl flex-col items-center px-6 text-center sm:px-8">
        <motion.div
          variants={container}
          initial="hidden"
          animate="show"
          className="flex max-w-3xl flex-col items-center"
        >
          <motion.div
            variants={item}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold/40 bg-white/60 px-4 py-1.5 text-sm font-medium text-green-dark shadow-sm backdrop-blur-sm"
          >
            <Sparkles size={16} className="text-gold" />
            نصمم لحظاتك الجميلة في القطيف والمنطقة الشرقية
          </motion.div>

          <motion.h1
            variants={item}
            className="font-cairo text-4xl font-extrabold leading-tight text-green-dark sm:text-5xl md:text-6xl"
          >
            ورود فاخرة
            <span className="relative mx-3 inline-block text-rose">
              وتنسيق أفراح
              <motion.svg
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1.2, delay: 1.4, ease: "easeInOut" }}
                viewBox="0 0 300 20"
                className="absolute -bottom-2 left-0 h-3 w-full text-gold"
                preserveAspectRatio="none"
              >
                <motion.path
                  d="M2 14 Q150 2 298 14"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                  fill="none"
                />
              </motion.svg>
            </span>
            بلمسة تُخطف الأنفاس
          </motion.h1>

          <motion.p
            variants={item}
            className="mt-6 max-w-2xl text-lg leading-relaxed text-ink/70 sm:text-xl"
          >
            من باقة ورد تُهدى بمحبة، إلى قاعة عرس متكاملة التنسيق — نحوّل كل
            مناسبة إلى ذكرى لا تُنسى بأيدٍ خبيرة وأزهار طازجة كل يوم.
          </motion.p>

          <motion.div variants={item} className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <a
              href="https://wa.me/966500000000"
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 rounded-full bg-rose px-7 py-3.5 text-base font-semibold text-white shadow-xl shadow-rose/30 transition-all hover:scale-105 hover:bg-rose-dark"
            >
              <MessageCircle size={20} className="transition-transform group-hover:rotate-12" />
              احجزي استشارة مجانية
            </a>
            <a
              href="#gallery"
              className="inline-flex items-center gap-2 rounded-full border-2 border-green-dark/20 bg-white/70 px-7 py-3.5 text-base font-semibold text-green-dark backdrop-blur-sm transition-all hover:scale-105 hover:border-green-dark/50"
            >
              شاهدي أعمالنا
            </a>
          </motion.div>

          <motion.div variants={item} className="mt-14 flex items-center gap-3 text-ink/50">
            <FlowerEmblem className="h-6 w-6 text-rose/70" />
            <span className="text-sm">توصيل يومي داخل القطيف · تنسيق قاعات احترافي</span>
            <FlowerEmblem className="h-6 w-6 text-rose/70" />
          </motion.div>
        </motion.div>
      </div>

      <motion.a
        href="#about"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, y: [0, 8, 0] }}
        transition={{ opacity: { delay: 1.5, duration: 0.6 }, y: { repeat: Infinity, duration: 1.8 } }}
        className="absolute bottom-6 left-1/2 -translate-x-1/2 text-green-dark/60"
        aria-label="انتقل للأسفل"
      >
        <ChevronDown size={30} />
      </motion.a>
    </section>
  );
}
