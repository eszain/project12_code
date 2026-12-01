"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Button } from "@/components/animate-ui/primitives/buttons/button";
import { Highlight, HighlightItem } from "@/components/animate-ui/primitives/effects/highlight";
import { FullLogo } from "./logo";
import { LOGO_GLIDE, useIntroPlaying } from "./intro";
import { ease } from "./motion-tokens";

const LINKS = [
  { title: "Overview", url: "#top" },
  { title: "Events", url: "#capabilities" },
  { title: "Analysis", url: "#workflow", workflowTab: "risk-3d" },
  { title: "Alerts", url: "#alerts", workflowTab: "alerts" },
  { title: "Vision", url: "#vision" },
  { title: "About", url: "#about" },
] as const;

type NavLink = (typeof LINKS)[number];

export function HomeHeader() {
  const playing = useIntroPlaying();
  const [open, setOpen] = useState(false);
  const [activeUrl, setActiveUrl] = useState<string>("#top");

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash;
      if (hash && LINKS.some((link) => link.url === hash)) {
        setActiveUrl(hash);
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, []);

  const handleLinkClick = (link: NavLink) => {
    setActiveUrl(link.url);
    setOpen(false);
    if ("workflowTab" in link && link.workflowTab) {
      window.dispatchEvent(
        new CustomEvent("cads-workflow-tab", { detail: link.workflowTab }),
      );
    }
  };

  return (
    <header data-slot="home-header" className="fixed inset-x-0 top-0 z-[70] border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-[1360px] items-center gap-4 px-5 md:px-8">
        <a
          href="#top"
          aria-label="CADS home"
          onClick={() => setActiveUrl("#top")}
          className="flex items-center gap-3 text-xl !text-foreground"
        >
          {!playing && (
            <motion.div layoutId="home-logo" transition={{ layout: LOGO_GLIDE }}>
              <FullLogo />
            </motion.div>
          )}
          <span className="rounded-md border border-border bg-accent/70 px-1.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground" aria-label="Version 0.4">
            v0.4
          </span>
          <span className="hidden border-l border-border pl-3 text-xs leading-tight text-muted-foreground xl:inline-block">
            Collision Avoidance
            <br />
            Decision Support
          </span>
        </a>

        <motion.div
          className="ml-auto flex items-center gap-2"
          initial={false}
          animate={playing ? { opacity: 0, x: 24, filter: "blur(6px)" } : { opacity: 1, x: 0, filter: "blur(0px)" }}
          transition={{ duration: 0.6, ease: ease.out, delay: 0.25 }}
        >
          <nav id="primary-navigation" aria-label="Primary navigation" className="hidden items-center lg:flex">
            <Highlight
              hover
              mode="parent"
              controlledItems
              value={activeUrl}
              className="rounded-md bg-accent"
              containerClassName="flex items-center gap-0.5"
            >
              {LINKS.map((link) => (
                <HighlightItem key={link.url} value={link.url}>
                  <a
                    href={link.url}
                    onClick={() => handleLinkClick(link)}
                    className={`relative z-10 inline-flex h-8 items-center rounded-md px-3 text-sm transition-colors ${
                      activeUrl === link.url
                        ? "!text-foreground font-medium"
                        : "!text-muted-foreground hover:!text-foreground"
                    }`}
                  >
                    {link.title}
                  </a>
                </HighlightItem>
              ))}
            </Highlight>
          </nav>

          <Button asChild hoverScale={1.03} tapScale={0.97} className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-primary px-3.5 text-sm font-medium !text-primary-foreground transition-colors hover:bg-primary/85">
            <Link href="/dashboard">
              <span className="size-1.5 rounded-full bg-primary-foreground/70" aria-hidden="true" />
              <span>Operator Site</span>
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Link>
          </Button>

          <button
            type="button"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex size-9 items-center justify-center rounded-lg border border-border bg-accent/60 text-foreground transition-colors hover:bg-accent lg:hidden"
          >
            {open ? <X className="size-4" aria-hidden="true" /> : <Menu className="size-4" aria-hidden="true" />}
          </button>
        </motion.div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-navigation"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: ease.out }}
            className="overflow-hidden border-t border-border bg-background/95 backdrop-blur-md lg:hidden"
          >
            <div className="mx-auto flex max-w-[1360px] flex-col gap-1 px-5 py-4">
              {LINKS.map((link) => (
                <a
                  key={link.url}
                  href={link.url}
                  onClick={() => handleLinkClick(link)}
                  className={`rounded-lg px-3 py-2 text-sm transition-colors ${
                    activeUrl === link.url
                      ? "bg-accent !text-foreground font-medium"
                      : "!text-muted-foreground hover:bg-accent/60 hover:!text-foreground"
                  }`}
                >
                  {link.title}
                </a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
