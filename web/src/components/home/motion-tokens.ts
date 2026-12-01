// Shared motion values for the landing page, so every element moves with the same feel.
export const ease = { out: [0.23, 1, 0.32, 1] as [number, number, number, number] };
export const blur = { surface: "blur(6px)", icon: "blur(4px)", panel: "blur(8px)" };
export const scale = { press: 0.96, icon: 0.5 };
export const spring = {
  press: { type: "spring", stiffness: 500, damping: 30 } as const,
  pop: { type: "spring", stiffness: 420, damping: 22 } as const,
  reflow: { type: "spring", stiffness: 380, damping: 36 } as const,
};

/** Fade, rise and un-blur as a block scrolls into view. */
export const reveal = (index: number) => ({
  initial: { opacity: 0, y: 24, filter: "blur(8px)" },
  whileInView: { opacity: 1, y: 0, filter: "blur(0px)" },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.7, ease: ease.out, delay: index * 0.09 },
});
