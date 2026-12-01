"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  Activity,
  Bell,
  ChevronLeft,
  ChevronRight,
  Compass,
  Crosshair,
  Orbit,
  Pause,
  Play,
  Radar,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/animate-ui/primitives/buttons/button";
import {
  Checkbox,
  CheckboxIndicator,
} from "@/components/animate-ui/primitives/radix/checkbox";
import { CadsMark } from "./logo";

interface OrbitCardSpec {
  id: string;
  label: string;
  title: string;
  renderBody: () => ReactNode;
}

function IngestionChecklist() {
  const [checks, setChecks] = useState([true, true, true]);
  const items = ["Space-Track JSON", "CCSDS KVN", "60 s TCA window"];

  return (
    <ul className="mt-2.5 space-y-1.5">
      {items.map((item, idx) => (
        <li key={item} className="flex items-center gap-2 text-[11px] text-muted-foreground">
          <Checkbox
            checked={checks[idx]}
            aria-label={item}
            onCheckedChange={(next) =>
              setChecks((prev) => prev.map((v, i) => (i === idx ? Boolean(next) : v)))
            }
            className="flex size-3.5 shrink-0 items-center justify-center rounded-[4px] border border-border bg-accent text-foreground"
          >
            <CheckboxIndicator className="size-2.5" />
          </Checkbox>
          <span className={checks[idx] ? "text-foreground" : "text-muted-foreground"}>
            {item}
          </span>
        </li>
      ))}
    </ul>
  );
}

const ORBIT_CARDS: readonly OrbitCardSpec[] = [
  {
    id: "monitoring",
    label: "Tabs",
    title: "Event Monitoring",
    renderBody: () => (
      <div className="mt-2.5">
        <div className="inline-flex rounded-md border border-border bg-accent/60 p-0.5 text-[10px]">
          <span className="rounded bg-background px-2 py-0.5 font-medium text-foreground">
            Active
          </span>
          <span className="px-2 py-0.5 text-muted-foreground">Watch</span>
          <span className="px-2 py-0.5 text-muted-foreground">Archived</span>
        </div>
        <p className="mt-2 text-[11px] leading-snug text-muted-foreground">
          SCISAT 1 · 2 passes kept 90 min apart.
        </p>
      </div>
    ),
  },
  {
    id: "cdm-review",
    label: "Accordion",
    title: "CDM Review",
    renderBody: () => (
      <div className="mt-2.5 divide-y divide-border/70 rounded-md border border-border/80 bg-accent/25 px-2.5 text-[11px]">
        <div className="flex items-center justify-between py-1.5 text-foreground">
          <span>CDM #3 · Latest</span>
          <span className="font-mono text-[10px]">2.4e-4</span>
        </div>
        <div className="flex items-center justify-between py-1.5 text-muted-foreground">
          <span>CDM #2 · Prior</span>
          <span className="font-mono text-[10px]">1.1e-4</span>
        </div>
      </div>
    ),
  },
  {
    id: "ingestion",
    label: "Checkbox",
    title: "Ingestion Checks",
    renderBody: () => <IngestionChecklist />,
  },
  {
    id: "esa-slice",
    label: "Sliding Number",
    title: "ESA Kelvins Sample",
    renderBody: () => (
      <div className="mt-2.5 text-center">
        <div className="font-mono text-2xl font-semibold tracking-tight text-foreground">
          475
        </div>
        <p className="mt-0.5 text-[10px] text-muted-foreground">
          CDMs across 30 events (18 action-level)
        </p>
      </div>
    ),
  },
  {
    id: "role-views",
    label: "Radio Group",
    title: "Role Views",
    renderBody: () => (
      <div className="mt-2.5 space-y-1.5 text-[11px]">
        <div className="flex items-center gap-2 text-foreground">
          <span className="size-2.5 rounded-full border-2 border-foreground bg-foreground/30" />
          <span>Operator · 3 metrics</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <span className="size-2.5 rounded-full border border-border" />
          <span>Specialist · RTN + history</span>
        </div>
        <div className="flex items-center gap-2 text-muted-foreground">
          <span className="size-2.5 rounded-full border border-border" />
          <span>Admin · All satellites</span>
        </div>
      </div>
    ),
  },
  {
    id: "risk-analysis",
    label: "Icons",
    title: "Risk Analysis",
    renderBody: () => (
      <div className="mt-2.5 grid grid-cols-3 gap-2">
        {[Radar, Activity, Crosshair, Orbit, Compass, ShieldCheck].map((Icon, i) => (
          <span
            key={i}
            className="flex h-7 items-center justify-center rounded-md border border-border/80 bg-accent/40 text-foreground"
          >
            <Icon className="size-3.5" aria-hidden="true" />
          </span>
        ))}
      </div>
    ),
  },
  {
    id: "replay-3d",
    label: "Progress",
    title: "3D Pass Replay",
    renderBody: () => (
      <div className="mt-2.5">
        <div className="flex items-center justify-between font-mono text-[10px] text-muted-foreground">
          <span>CesiumJS ±10 s</span>
          <span className="text-foreground">76%</span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-accent">
          <div className="h-full w-3/4 rounded-full bg-foreground" />
        </div>
      </div>
    ),
  },
  {
    id: "outbox",
    label: "Toast",
    title: "Alert Outbox",
    renderBody: () => (
      <div className="mt-2.5 flex items-center justify-between gap-2 rounded-lg border border-border bg-accent/50 px-2.5 py-2 text-[11px]">
        <span className="flex items-center gap-1.5 text-foreground">
          <Bell className="size-3.5 shrink-0" aria-hidden="true" />
          <span>ACTION logged</span>
        </span>
        <span className="font-mono text-[10px] text-muted-foreground">IndexedDB</span>
      </div>
    ),
  },
  {
    id: "operator-insight",
    label: "Switch",
    title: "Operator Insight",
    renderBody: () => (
      <div className="mt-2.5 space-y-2 text-[11px]">
        <div className="flex items-center justify-between text-foreground">
          <span>Source Pc severity</span>
          <span className="inline-flex h-4 w-7 items-center justify-end rounded-full bg-foreground p-0.5">
            <span className="size-3 rounded-full bg-background" />
          </span>
        </div>
        <div className="flex items-center justify-between text-muted-foreground">
          <span>Command spacecraft</span>
          <span className="inline-flex h-4 w-7 items-center justify-start rounded-full border border-border bg-accent p-0.5">
            <span className="size-3 rounded-full bg-muted-foreground" />
          </span>
        </div>
      </div>
    ),
  },
];

const CARD_COUNT = ORBIT_CARDS.length;
const STEP_DEG = 360 / CARD_COUNT;

export function Capabilities() {
  const reduceMotion = Boolean(useReducedMotion());
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [angleDeg, setAngleDeg] = useState(0);
  const lastTimeRef = useRef<number | null>(null);

  const isSpinning = !paused && !hovered && !reduceMotion;

  useEffect(() => {
    if (!isSpinning) {
      lastTimeRef.current = null;
      return;
    }

    let rafId = 0;
    const tick = (now: number) => {
      if (lastTimeRef.current !== null) {
        const dt = Math.min((now - lastTimeRef.current) / 1000, 0.1);
        setAngleDeg((prev) => (prev + dt * 9) % 360);
      }
      lastTimeRef.current = now;
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isSpinning]);

  const normalized = ((angleDeg % 360) + 360) % 360;
  const activeIndex =
    (CARD_COUNT - (Math.round(normalized / STEP_DEG) % CARD_COUNT)) % CARD_COUNT;

  const focusCard = (targetIdx: number) => {
    const targetAngle = (CARD_COUNT - targetIdx) * STEP_DEG;
    setAngleDeg(targetAngle);
  };

  const stepBy = (delta: number) => {
    const nextIdx = (activeIndex + delta + CARD_COUNT) % CARD_COUNT;
    focusCard(nextIdx);
  };

  return (
    <section
      id="capabilities"
      aria-label="Core capabilities"
      className="mx-auto w-full max-w-[1360px] scroll-mt-24 px-5 pt-6 pb-20 md:px-8"
    >
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
          Every capability, live.
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
          Interactive primitives power event monitoring, CDM revision review, risk analysis, and browser-local alert triage.
        </p>
      </div>

      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className="relative mt-8 overflow-hidden rounded-2xl border border-border/70 bg-background/90 px-4 py-8 md:h-[510px] md:px-8 md:py-0"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.08)_0%,transparent_56%)]"
        />

        <div
          aria-hidden="true"
          className="pointer-events-none hidden md:flex md:absolute md:inset-0 md:items-center md:justify-center"
        >
          <div className="relative flex items-center justify-center">
            <div className="absolute size-48 rounded-full bg-foreground/10 blur-3xl" />
            <CadsMark className="relative size-28 text-foreground drop-shadow-[0_0_24px_rgba(255,255,255,0.18)]" />
          </div>
        </div>

        <div
          className="relative mx-auto flex h-full w-full items-center justify-center md:[perspective:1200px]"
        >
          {ORBIT_CARDS.map((card, index) => {
            const thetaDeg = angleDeg + index * STEP_DEG;
            const thetaRad = (thetaDeg * Math.PI) / 180;
            const x = Math.sin(thetaRad) * 390;
            const y = Math.cos(thetaRad) * 145;
            const depth = (Math.cos(thetaRad) + 1) / 2;
            const scale = 0.74 + depth * 0.26;
            const opacity = 0.34 + depth * 0.66;
            const rotateY = Math.sin(thetaRad) * -14;
            const rotateX = Math.cos(thetaRad) * 6;
            const zIndex = Math.round(depth * 30);
            const isActive = index === activeIndex;

            const orbitStyle = {
              "--orbit-transform": `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0px) scale(${scale.toFixed(3)}) rotateY(${rotateY.toFixed(1)}deg) rotateX(${rotateX.toFixed(1)}deg)`,
              "--orbit-opacity": opacity.toFixed(3),
              "--orbit-z": zIndex,
            } as CSSProperties;

            return (
              <motion.article
                key={card.id}
                data-active={isActive}
                onClick={() => focusCard(index)}
                style={orbitStyle}
                className={`w-full max-w-[300px] cursor-pointer rounded-xl border bg-zinc-950/95 p-4 text-left shadow-[0_18px_48px_rgba(0,0,0,0.65)] transition-colors md:absolute md:w-[244px] md:[transform:var(--orbit-transform)] md:[opacity:var(--orbit-opacity)] md:[z-index:var(--orbit-z)] ${
                  isActive
                    ? "border-foreground/35"
                    : "hidden border-border/80 hover:border-foreground/25 md:block"
                }`}
              >
                <span className="block font-mono text-[10px] tracking-wider text-muted-foreground">
                  {card.label}
                </span>
                <h3 className="mt-1 text-sm font-medium tracking-tight text-foreground">
                  {card.title}
                </h3>
                {card.renderBody()}
              </motion.article>
            );
          })}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-xs text-muted-foreground">
          {String(activeIndex + 1).padStart(2, "0")} / {String(CARD_COUNT).padStart(2, "0")} ·{" "}
          <span className="text-foreground">{ORBIT_CARDS[activeIndex].title}</span>
        </p>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            hoverScale={1.03}
            tapScale={0.97}
            aria-label="Previous capability"
            onClick={() => stepBy(-1)}
            className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-accent/60 text-foreground transition-colors hover:bg-accent"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            hoverScale={1.03}
            tapScale={0.97}
            aria-label="Next capability"
            onClick={() => stepBy(1)}
            className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-accent/60 text-foreground transition-colors hover:bg-accent"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            hoverScale={1.03}
            tapScale={0.97}
            aria-label={paused ? "Resume orbital carousel" : "Pause orbital carousel"}
            aria-pressed={paused}
            onClick={() => setPaused((p) => !p)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-accent/60 px-3 text-xs font-medium text-foreground transition-colors hover:bg-accent"
          >
            {paused ? (
              <>
                <Play className="size-3.5" aria-hidden="true" />
                <span>Resume</span>
              </>
            ) : (
              <>
                <Pause className="size-3.5" aria-hidden="true" />
                <span>Pause</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </section>
  );
}
