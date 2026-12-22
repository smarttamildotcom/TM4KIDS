"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useExperience } from "@/lib/experience/ExperienceProvider";
import { Sparkles } from "lucide-react";
import { QuestyHeroIllustration } from "@/components/illustrations/QuestyHeroIllustration";
import { Container } from "@/components/ui/Container";

export function Hero() {
  const { t, motionEnabled } = useExperience();
  const reduced = useReducedMotion();
  const animated = motionEnabled && !reduced;
  const section = useRef<HTMLElement>(null!);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start start", "end start"] });
  const backY = useTransform(scrollYProgress, [0, 1], [0, 140]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -45]);
  const questyY = useTransform(scrollYProgress, [0, 1], [0, 95]);
  const questyScale = useTransform(scrollYProgress, [0, 1], [1, 1.12]);
  return (
    <section ref={section} id="start" className="relative overflow-hidden bg-gradient-to-b from-detective-blue-50 via-white to-white">
      <motion.div aria-hidden="true" style={animated ? { y: backY } : { y: 0 }} className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-detective-yellow-300/40 blur-3xl" />
        <div className="absolute -right-20 top-40 h-80 w-80 rounded-full bg-detective-orange-400/30 blur-3xl" />
      </motion.div>
      <Container className="relative grid items-center gap-8 pb-14 pt-8 sm:pt-10 lg:grid-cols-[55%_45%] lg:gap-10 lg:pb-20 lg:pt-12">
        <motion.div style={animated ? { y: textY } : { y: 0 }} className="text-center lg:text-left"><div className="idea-enter">
          <p className="inline-flex items-center gap-2 rounded-full bg-detective-yellow-100 px-4 py-2 font-display text-sm font-semibold text-detective-orange-600">
            <Sparkles className="idea-spark h-4 w-4" aria-hidden="true" /> {t.badge}
          </p>
          <h1 className="mt-5 font-display text-3xl font-bold leading-tight text-detective-blue-900 sm:text-4xl lg:text-5xl">
            {t.heading} <span className="text-detective-orange-500">{t.headingAccent}</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-lg text-detective-blue-700/85 sm:text-xl lg:mx-0">
            {t.intro}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2 font-display text-sm font-bold text-detective-blue-800 lg:justify-start">
            <span className="rounded-full bg-white px-4 py-2 shadow-sm">🎨 {t.create}</span><span className="rounded-full bg-white px-4 py-2 shadow-sm">💡 {t.invent}</span><span className="rounded-full bg-white px-4 py-2 shadow-sm">⭐ {t.brand}</span><span className="rounded-full bg-white px-4 py-2 shadow-sm">🚀 {t.imagine}</span>
          </div>
          <p className="mt-4 text-sm font-semibold text-green-700">✨ {t.free}</p>
        </div></motion.div>
        <motion.div style={animated ? { y: questyY, scale: questyScale } : { y: 0, scale: 1 }}><QuestyHeroIllustration /></motion.div>
      </Container>
    </section>
  );
}
