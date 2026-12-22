"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { ArrowRight, Search } from "lucide-react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Container } from "@/components/ui/Container";
import { useExperience } from "@/lib/experience/ExperienceProvider";

/** Scroll-controlled camera move through IP2Kids' original Creator Park art. */
export function CinematicAdventurePreview() {
  const { motionEnabled } = useExperience();
  const reduced = useReducedMotion();
  const animated = motionEnabled && !reduced;
  const stage = useRef<HTMLElement>(null!);
  const { scrollYProgress } = useScroll({ target: stage, offset: ["start end", "end start"] });
  const cameraScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.05, 1.13, 1.19]);
  const cameraY = useTransform(scrollYProgress, [0, 1], ["-2%", "2%"]);
  const sceneTwo = useTransform(scrollYProgress, [0, 0.35, 0.7, 1], [0, 0, 1, 1]);
  const copyY = useTransform(scrollYProgress, [0, 0.5, 1], [22, 0, -12]);

  return (
    <section aria-labelledby="cinematic-adventure-title" ref={stage} className="overflow-hidden bg-detective-blue-900 py-10 sm:py-16 lg:py-20">
      <Container>
        <div className="grid items-center gap-8 lg:grid-cols-[.9fr_1.25fr] lg:gap-12">
          <motion.div style={animated ? { y: copyY } : { y: 0 }} className="text-center lg:text-left">
            <p className="inline-flex items-center gap-2 font-display text-sm font-semibold text-detective-yellow-300"><Search aria-hidden="true" className="h-4 w-4"/> Creator Park · Case 1</p>
            <h2 id="cinematic-adventure-title" className="mt-4 font-display text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">Step into Questy’s first mystery.</h2>
            <p className="mt-4 text-base leading-relaxed text-white/90 sm:text-lg">Four young creators. Four different creations. Can you help Questy discover who made what?</p>
            <Link href="/worlds/1" className="adventure-action mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-detective-yellow-400 px-6 py-3 font-display font-bold text-detective-blue-900 shadow-lg hover:bg-detective-yellow-300">Start the free adventure <ArrowRight aria-hidden="true" className="h-5 w-5"/></Link>
          </motion.div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-[1.75rem] border-4 border-white/15 bg-detective-blue-700 shadow-2xl sm:aspect-video">
            <motion.div className="absolute inset-0" style={animated ? { scale: cameraScale, y: cameraY } : { scale: 1, y: 0 }}>
              <Image src="/cases/world-1/scene-1-welcome.png" fill alt="Questy welcomes a little detective to Creator Park" sizes="(min-width: 1024px) 56vw, 100vw" className="object-cover"/>
              {animated && <motion.div aria-hidden="true" className="absolute inset-0" style={{ opacity: sceneTwo }}><Image src="/cases/world-1/scene-2-creators.png" fill alt="" sizes="(min-width: 1024px) 56vw, 100vw" className="object-cover"/></motion.div>}
            </motion.div>
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[1.5rem] ring-1 ring-inset ring-white/20"/>
          </div>
        </div>
      </Container>
    </section>
  );
}
