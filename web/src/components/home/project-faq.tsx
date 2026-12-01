"use client";

import Link from "next/link";
import { ArrowRight, LayoutGrid } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/animate-ui/components/radix/accordion";
import { Button } from "@/components/animate-ui/primitives/buttons/button";
import { CAPSTONE_RELEASES, PROJECT_FAQS } from "./project-content";

export function ProjectFaq() {
  return (
    <section
      id="vision"
      aria-labelledby="project-faq-heading"
      className="mx-auto w-full max-w-[1360px] scroll-mt-24 border-t border-border/70 px-5 py-16 md:px-8 md:py-20"
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-12">
        <div>
          <h2
            id="project-faq-heading"
            className="text-3xl font-medium tracking-tight text-foreground sm:text-4xl"
          >
            Project questions and roadmap
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            Delivery spans five ENG 4000 releases from Fall 2026 discovery through final CSA handover on April 29, 2027.
          </p>

          <ol
            aria-label="Capstone release milestones"
            className="mt-7 divide-y divide-border/70 rounded-2xl border border-border bg-accent/25 px-5"
          >
            {CAPSTONE_RELEASES.map((release) => (
              <li
                key={release.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3.5 text-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex min-w-8 justify-center rounded-md border border-border bg-background px-1.5 py-0.5 font-mono text-xs font-medium text-foreground">
                    {release.id}
                  </span>
                  <span className="font-medium text-foreground">{release.name}</span>
                </div>
                <span className="font-mono text-xs text-muted-foreground">
                  {release.when} · {release.status}
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div className="rounded-2xl border border-border bg-accent/20 px-6 py-2">
          <Accordion type="single" collapsible defaultValue={PROJECT_FAQS[0].id}>
            {PROJECT_FAQS.map((faq) => (
              <AccordionItem key={faq.id} value={faq.id} className="border-border/70">
                <AccordionTrigger className="py-5 text-base font-medium text-foreground hover:no-underline">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="pb-5 text-sm leading-relaxed text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>

      <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-2xl border border-border bg-accent/35 p-6 sm:flex-row sm:items-center md:p-8">
        <div className="max-w-xl">
          <h3 className="text-2xl font-medium tracking-tight text-foreground">
            Inspect an encounter in the browser
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Load the 9 bundled sample CDMs or the 30-event ESA Kelvins slice inside the console with zero setup or credentials.
          </p>
        </div>

        <Button
          asChild
          hoverScale={1.03}
          tapScale={0.97}
          className="inline-flex h-11 shrink-0 items-center gap-2.5 rounded-lg bg-primary px-5 text-sm font-medium !text-primary-foreground transition-colors hover:bg-primary/85"
        >
          <Link href="/dashboard">
            <LayoutGrid className="size-4" aria-hidden="true" />
            <span>Operator Site</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
