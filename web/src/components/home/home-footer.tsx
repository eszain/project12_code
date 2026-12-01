import { CadsMark } from "./logo";

export function HomeFooter() {
  return (
    <footer id="about" className="mt-auto scroll-mt-24 border-t border-border">
      <div className="mx-auto flex w-full max-w-[1360px] flex-col items-start justify-between gap-4 px-5 py-7 text-xs text-muted-foreground md:flex-row md:items-center md:px-8">
        <div className="flex items-center gap-2.5 font-mono tracking-wider text-foreground">
          <CadsMark className="size-4 shrink-0" />
          <span>CADS / PROJECT 12</span>
        </div>
        <p className="leading-relaxed">
          ENG 4000 Capstone · Modernization of the Collision Avoidance Detection System · Project partner:{" "}
          <span className="text-foreground">Canadian Space Agency</span>
        </p>
        <span className="shrink-0 font-mono tracking-wider">2026—27</span>
      </div>
    </footer>
  );
}
