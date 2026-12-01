"use client";

import { motion } from "motion/react";
import { ease } from "./motion-tokens";

const DRAW = 1.3;
const FILL = 0.45;

/** CADS mark: a planet, its orbit and a satellite. Strokes draw themselves when `draw` is set. */
export function CadsMark({ draw = false, className }: { draw?: boolean; className?: string }) {
  const stroke = { stroke: "currentColor", strokeWidth: 3.2, fill: "none", strokeLinecap: "round" as const };
  const start = draw ? { pathLength: 0 } : false;
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className ?? "block size-full"}>
      <motion.circle cx="32" cy="32" r="12" {...stroke} initial={start} animate={{ pathLength: 1 }} transition={{ duration: DRAW, ease: "easeInOut" }} />
      <motion.ellipse cx="32" cy="32" rx="28" ry="10" transform="rotate(-28 32 32)" {...stroke} initial={start} animate={{ pathLength: 1 }} transition={{ duration: DRAW, delay: 0.2, ease: "easeInOut" }} />
      <motion.circle cx="53.5" cy="21" r="3.6" fill="currentColor" initial={draw ? { scale: 0, opacity: 0 } : false} animate={{ scale: 1, opacity: 1 }} transition={{ duration: FILL, delay: DRAW - 0.1, ease: ease.out }} style={{ transformOrigin: "53.5px 21px" }} />
    </svg>
  );
}

/** Mark and wordmark together, as shown in the header and the intro. */
export function FullLogo({ draw = false, className }: { draw?: boolean; className?: string }) {
  return (
    <span className={`flex items-center gap-[0.35em] ${className ?? ""}`}>
      <CadsMark draw={draw} className="block size-[1.15em] shrink-0" />
      <motion.span
        className="font-medium tracking-tight"
        initial={draw ? { opacity: 0, filter: "blur(8px)" } : false}
        animate={{ opacity: 1, filter: "blur(0px)" }}
        transition={{ duration: FILL + 0.3, delay: draw ? 0.5 : 0, ease: ease.out }}
      >
        CADS
      </motion.span>
    </span>
  );
}
