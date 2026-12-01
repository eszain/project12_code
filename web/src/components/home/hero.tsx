"use client";

import Link from "next/link";
import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { MotionConfig, motion } from "motion/react";
import { ArrowRight, LayoutGrid, Play } from "lucide-react";
import { Button } from "@/components/animate-ui/primitives/buttons/button";
import { EarthVisual } from "@/components/scene/earth-visual";
import { useIntroDone } from "./intro";
import { ease } from "./motion-tokens";

const rise = (index: number, done: boolean) => ({
  initial: { opacity: 0, y: 20, filter: "blur(10px)" },
  animate: done ? { opacity: 1, y: 0, filter: "blur(0px)" } : { opacity: 0, y: 20, filter: "blur(10px)" },
  transition: { duration: 0.65, ease: ease.out, delay: index * 0.08 },
});

function LineReveal({ text, done, delay, className = "" }: { text: string; done: boolean; delay: number; className?: string }) {
  if (!done) return <span className={`block invisible ${className}`}>{text}</span>;
  return (
    <span className={`block ${className}`}>
      {text.split(" ").map((word, index) => (
        <motion.span
          key={index}
          className="inline-block"
          initial={{ opacity: 0, y: 22, filter: "blur(10px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.6, ease: ease.out, delay: delay + index * 0.06 }}
        >
          {word}
          {"\u00A0"}
        </motion.span>
      ))}
    </span>
  );
}

export function Hero() {
  const done = useIntroDone();
  const globeStageRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const stage = globeStageRef.current;
      if (!stage) return;
      gsap.set(stage, { filter: "grayscale(1) contrast(1.08)" });
      if (!done) return;

      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: reduce)", () => {
        gsap.set(stage, { opacity: 1, scale: 1, filter: "grayscale(1) contrast(1.08)" });
      });
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          stage,
          { opacity: 0.25, scale: 0.94, filter: "grayscale(1) contrast(1.08)" },
          { opacity: 1, scale: 1, duration: 0.95, ease: "power3.out" },
        );
      });
      return () => mm.revert();
    },
    { scope: globeStageRef, dependencies: [done] },
  );

  return (
    <MotionConfig reducedMotion="user">
      <section aria-labelledby="hero-title" className="mx-auto grid w-full max-w-[1360px] grid-cols-1 items-center gap-10 px-5 pt-28 pb-12 md:px-8 md:pt-32 lg:grid-cols-[0.86fr_1.14fr] lg:gap-12 lg:pb-16">
        <div className="flex min-w-0 flex-col items-start">
          <motion.p {...rise(0, done)} className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-accent/60 px-3 py-1 font-mono text-[11px] tracking-wider text-muted-foreground">
            <span className="size-1.5 rounded-full bg-foreground" aria-hidden="true" />
            CSA / ENG 4000 CAPSTONE
          </motion.p>

          <h1 id="hero-title" className="max-w-[680px] text-4xl font-medium tracking-tight text-foreground sm:text-5xl lg:text-6xl xl:text-[4.1rem] xl:leading-[1.03]">
            <LineReveal text="Satellite" done={done} delay={0} />
            <LineReveal text="Collision Risk," done={done} delay={0.1} />
            <LineReveal text="Clearly Understood." done={done} delay={0.22} className="text-neutral-400" />
          </h1>

          <motion.p {...rise(4, done)} className="mt-6 max-w-[520px] text-base leading-relaxed text-muted-foreground md:text-lg">
            A decision-support interface for monitoring close approaches, reviewing conjunction data, and supporting informed operational decisions for spacecraft safety.
          </motion.p>

          <motion.div {...rise(5, done)} className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild hoverScale={1.03} tapScale={0.97} className="inline-flex h-11 items-center gap-2.5 rounded-lg bg-primary px-5 text-sm font-medium !text-primary-foreground transition-colors hover:bg-primary/85">
              <Link href="/dashboard">
                <LayoutGrid className="size-4" aria-hidden="true" />
                Operator Site
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild hoverScale={1.03} tapScale={0.97} className="inline-flex h-11 items-center gap-2.5 rounded-lg border border-border bg-accent/70 px-5 text-sm font-medium !text-foreground transition-colors hover:bg-accent">
              <a href="#capabilities">
                <Play className="size-3.5" aria-hidden="true" />
                See How It Works
              </a>
            </Button>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97, filter: "blur(10px)" }}
          animate={done ? { opacity: 1, scale: 1, filter: "blur(0px)" } : { opacity: 0, scale: 0.97, filter: "blur(10px)" }}
          transition={{ duration: 0.75, ease: ease.out, delay: 0.2 }}
          aria-label="Interactive 3D orbital visualization. Decorative Earth, satellite, and debris objects are not live orbital predictions."
          className="relative min-w-0 rounded-2xl bg-accent p-1"
        >
          <div className="relative h-[380px] w-full overflow-hidden rounded-xl bg-background bg-[radial-gradient(var(--color-border)_1px,transparent_1px)] [background-size:18px_18px] sm:h-[480px] lg:h-[580px]">
            <div className="pointer-events-none absolute top-4 right-4 z-10 inline-flex items-center gap-2 rounded-md border border-border bg-background/80 px-2.5 py-1 font-mono text-[10px] tracking-widest text-muted-foreground backdrop-blur-sm">
              ORBITAL VISUALIZATION
              <span className="size-1.5 rounded-full bg-foreground" aria-hidden="true" />
            </div>

            <div ref={globeStageRef} data-globe-grayscale="true" className="size-full">
              <EarthVisual />
            </div>

            <div className="pointer-events-none absolute bottom-4 left-4 z-10 inline-flex items-center gap-2 rounded-md border border-border bg-background/80 px-2.5 py-1 font-mono text-[10px] tracking-widest text-muted-foreground backdrop-blur-sm">
              <span className="text-foreground">01</span>
              EARTH / LOW-EARTH ORBIT
            </div>
          </div>
        </motion.div>
      </section>
    </MotionConfig>
  );
}
