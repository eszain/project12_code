"use client";

import { useEffect, useState } from "react";
import { HelpCircle, Layers3 } from "lucide-react";
import {
  Tabs,
  TabsContent,
  TabsContents,
  TabsList,
  TabsTrigger,
} from "@/components/animate-ui/components/radix/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/animate-ui/components/animate/tooltip";
import { ORBITAL_TERMS, WORKFLOW_STAGES } from "./project-content";

export function ProjectWorkflow() {
  const [activeTab, setActiveTab] = useState<string>(WORKFLOW_STAGES[0].id);

  useEffect(() => {
    const syncHash = () => {
      if (window.location.hash === "#alerts") setActiveTab("alerts");
      else if (window.location.hash === "#workflow") setActiveTab("risk-3d");
    };
    const onTabEvent = (event: Event) => {
      const tab = (event as CustomEvent<string>).detail;
      if (WORKFLOW_STAGES.some((stage) => stage.id === tab)) {
        setActiveTab(tab);
      }
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    window.addEventListener("cads-workflow-tab", onTabEvent);
    return () => {
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("cads-workflow-tab", onTabEvent);
    };
  }, []);

  return (
    <section
      id="workflow"
      aria-labelledby="workflow-heading"
      className="mx-auto w-full max-w-[1360px] scroll-mt-24 border-t border-border/70 px-5 py-16 md:px-8 md:py-20"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h2
            id="workflow-heading"
            className="text-3xl font-medium tracking-tight text-foreground sm:text-4xl"
          >
            How a CDM becomes an operator call
          </h2>
          <p className="mt-3 text-base leading-relaxed text-muted-foreground">
            CADS replaces multi-tab spreadsheet reviews with an interactive browser console. Select a stage to inspect what runs at each step.
          </p>
        </div>

        <TooltipProvider>
          <div role="group" className="flex flex-wrap items-center gap-2" aria-label="Key orbital terms">
            {ORBITAL_TERMS.map(({ term, note }) => (
              <Tooltip key={term} side="top">
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-border bg-accent/50 px-2.5 font-mono text-xs text-foreground transition-colors hover:bg-accent"
                  >
                    <span>{term}</span>
                    <HelpCircle className="size-3.5 text-muted-foreground" aria-hidden="true" />
                  </button>
                </TooltipTrigger>
                <TooltipContent className="max-w-[240px]">
                  {note}
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
        </TooltipProvider>
      </div>

      <div id="alerts" className="scroll-mt-24">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-8 gap-6">
        <TabsList className="grid h-auto w-full grid-cols-1 gap-1 rounded-xl border border-border bg-accent/40 p-1 sm:grid-cols-2 lg:grid-cols-4">
          {WORKFLOW_STAGES.map((stage) => (
            <TabsTrigger
              key={stage.id}
              value={stage.id}
              className="justify-start gap-2 rounded-lg px-3.5 py-2.5 text-left text-sm"
            >
              <span className="font-mono text-xs text-muted-foreground">{stage.step}</span>
              <span>{stage.tabLabel}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContents>
          {WORKFLOW_STAGES.map((stage) => (
            <TabsContent key={stage.id} value={stage.id}>
              <div className="grid grid-cols-1 gap-6 rounded-2xl border border-border bg-accent/30 p-5 md:p-7 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
                <div className="flex flex-col justify-between gap-5">
                  <div>
                    <p className="font-mono text-xs text-muted-foreground">
                      Stage {stage.step}
                    </p>
                    <h3 className="mt-2 text-2xl font-medium tracking-tight text-foreground">
                      {stage.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                      {stage.summary}
                    </p>
                  </div>

                  <div className="rounded-xl border border-border/80 bg-background/80 p-4">
                    <div className="flex items-center gap-2 text-xs font-medium text-foreground">
                      <Layers3 className="size-4 text-muted-foreground" aria-hidden="true" />
                      <span>Implementation detail</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {stage.mechanism}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-background p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3.5">
                    <span className="font-mono text-xs font-medium text-foreground">
                      {stage.panelTitle}
                    </span>
                    <span className="rounded-md border border-border bg-accent/60 px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {stage.panelTag}
                    </span>
                  </div>

                  <dl className="divide-y divide-border/70">
                    {stage.rows.map((row) => (
                      <div
                        key={row.label}
                        className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                      >
                        <dt className="text-xs font-medium text-muted-foreground">
                          {row.label}
                        </dt>
                        <dd
                          className={`font-mono text-xs sm:text-right ${
                            row.tone === "warn"
                              ? "text-amber-300"
                              : row.tone === "accent"
                                ? "text-foreground"
                                : "text-muted-foreground"
                          }`}
                        >
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <p className="mt-3 border-t border-border/70 pt-3 text-xs leading-relaxed text-muted-foreground">
                    {stage.footnote}
                  </p>
                </div>
              </div>
            </TabsContent>
          ))}
        </TabsContents>
      </Tabs>
      </div>
    </section>
  );
}
