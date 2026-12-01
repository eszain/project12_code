"use client";

import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { createContext, use, useEffect, useState, type ReactNode } from "react";
import { FullLogo } from "./logo";
import { ease } from "./motion-tokens";

const DRAW = 1.3;
const FILL = 0.45;
const HOLD = 0.3;
const GLIDE = 0.75;

export const LOGO_GLIDE = { type: "spring", stiffness: 150, damping: 24, mass: 0.9 } as const;

const IntroContext = createContext({ playing: false, done: true });

/** True once the intro has finished (or was skipped), so the hero can start its entrance. */
export function useIntroDone() {
  return use(IntroContext).done;
}

export function useIntroPlaying() {
  return use(IntroContext).playing;
}

/** Plays the logo-draw intro over the page, then lets the logo glide into the header. */
export function IntroProvider({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const [playing, setPlaying] = useState(true);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (reduce) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    const glide = setTimeout(() => setPlaying(false), (DRAW + FILL + HOLD) * 1000);
    const finish = setTimeout(() => {
      root.style.overflow = "";
      setDone(true);
    }, (DRAW + FILL + HOLD + GLIDE * 0.45) * 1000);
    return () => {
      clearTimeout(glide);
      clearTimeout(finish);
      root.style.overflow = "";
    };
  }, [reduce]);

  const intro = playing && !reduce;

  return (
    <MotionConfig reducedMotion="user">
      <IntroContext value={{ playing: intro, done: done || Boolean(reduce) }}>
        <AnimatePresence>
          {intro && (
            <motion.div
              key="intro"
              data-slot="home-intro"
              aria-hidden="true"
              className="fixed inset-0 z-[60] flex items-center justify-center bg-background"
              exit={{ opacity: 0, transition: { duration: GLIDE * 0.8, ease: ease.out } }}
            >
              <motion.div
                className="absolute size-[60vmin] rounded-full bg-foreground/10 blur-3xl"
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{ opacity: [0, 0, 1, 0.6], scale: [0.4, 0.4, 1.1, 1] }}
                transition={{ duration: DRAW + FILL + HOLD, times: [0, DRAW / (DRAW + FILL + HOLD), 0.85, 1], ease: ease.out }}
              />
            </motion.div>
          )}
        </AnimatePresence>
        {intro && (
          <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[61] flex items-center justify-center">
            <motion.div layoutId="home-logo" transition={{ layout: LOGO_GLIDE }} className="text-[min(18vw,6rem)] text-foreground">
              <FullLogo draw />
            </motion.div>
          </div>
        )}
        {children}
      </IntroContext>
    </MotionConfig>
  );
}
