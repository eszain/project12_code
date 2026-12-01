"use client";

import Link from "next/link";
import { ArrowUpRight, Database, ShieldAlert } from "lucide-react";
import { Button } from "@/components/animate-ui/primitives/buttons/button";
import { Highlight, HighlightItem } from "@/components/animate-ui/primitives/effects/highlight";
import { BUNDLED_DATASETS, SYSTEM_BOUNDARIES } from "./project-content";

const OVERVIEW_LINKS = [
  { href: "/vision", label: "View full roadmap" },
  { href: "/site-visit", label: "Read site-visit evidence" },
] as const;

export function ProjectOverview() {
  return (
    <section
      id="project-scope"
      aria-labelledby="project-scope-heading"
      className="mx-auto w-full max-w-[1360px] scroll-mt-24 border-t border-border/70 px-5 py-16 md:px-8 md:py-20"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-12">
        <div>
          <h2
            id="project-scope-heading"
            className="text-3xl font-medium tracking-tight text-foreground sm:text-4xl"
          >
            Built for CSA review, transparent about its limits
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
            CADS is an ENG 4000 capstone project developed with the Canadian Space Agency. The browser app runs the TypeScript correlation, severity, and visualization pipeline locally with no credentials, alongside a Python FastAPI and SQLite reference service.
          </p>

          <Highlight
            hover
            mode="parent"
            controlledItems
            boundsOffset={{ top: -1, left: -1, width: 2, height: 2 }}
            className="rounded-xl bg-foreground/25"
            containerClassName="mt-8 flex flex-col gap-3"
          >
            {BUNDLED_DATASETS.map((dataset) => (
              <HighlightItem key={dataset.name} value={dataset.name}>
                <article className="rounded-xl border border-border bg-accent/35 p-5 transition-colors">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="flex items-center gap-2 text-base font-medium text-foreground">
                      <Database className="size-4 text-muted-foreground" aria-hidden="true" />
                      <span>{dataset.name}</span>
                    </h3>
                    <span className="font-mono text-xs text-muted-foreground">
                      {dataset.count}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {dataset.detail}
                  </p>
                </article>
              </HighlightItem>
            ))}
          </Highlight>
        </div>

        <div className="flex flex-col gap-6 rounded-2xl border border-border bg-accent/25 p-6 md:p-7">
          <div>
            <h3 className="flex items-center gap-2 text-lg font-medium text-foreground">
              <ShieldAlert className="size-4 text-amber-300" aria-hidden="true" />
              <span>Operational and scientific boundaries</span>
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Every risk check on screen keeps source provenance visible so operators know what comes from the CDM and what is experimental.
            </p>
          </div>

          <ul className="divide-y divide-border/70 border-y border-border/70">
            {SYSTEM_BOUNDARIES.map((item) => (
              <li key={item} className="py-3.5 text-sm leading-relaxed text-muted-foreground">
                {item}
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            {OVERVIEW_LINKS.map((link) => (
              <Button
                key={link.href}
                asChild
                hoverScale={1.03}
                tapScale={0.97}
                className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-medium !text-foreground transition-colors hover:bg-accent"
              >
                <Link href={link.href}>
                  <span>{link.label}</span>
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
