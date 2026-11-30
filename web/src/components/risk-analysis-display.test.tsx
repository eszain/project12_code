// @vitest-environment jsdom
// The four risk checks appear in the event summary card only after "Run risk analysis" (issue #9).
import { cleanup, render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { analyzeEvent } from "@/lib/cads/analyze";
import { Store, latestRevision } from "@/lib/cads/store";
import { EventSummaryCard } from "./event-summary-card";

// Working out maneuver options takes seconds, longer on a busy machine.
vi.setConfig({ testTimeout: 30_000 });

const DATA = join(__dirname, "../../../data/fixtures");
const HOUR = 3600000;

function testEvent() {
  const store = new Store();
  store.importDocuments([1, 2, 3].map((n) => ({ name: `synthetic_high_risk_${n}.json`, content: readFileSync(join(DATA, "synthetic", `synthetic_high_risk_${n}.json`), "utf8"), label: "test" })));
  return store.getSnapshot().events[0];
}

afterEach(cleanup);

describe("risk analysis in the event summary card", () => {
  const event = testEvent();
  const now = latestRevision(event).cdm.tca - 15.7 * HOUR;

  it("is hidden until the risk analysis has been run", () => {
    render(<EventSummaryCard event={event} now={now} selected onSelect={() => {}} view="operator" />);
    expect(screen.queryByLabelText("Risk analysis")).toBeNull();
  });

  it("shows the panel after the risk analysis, in both views", () => {
    for (const view of ["operator", "specialist"] as const) {
      render(<EventSummaryCard event={event} analysis={analyzeEvent(event, now)} now={now} selected onSelect={() => {}} view={view} />);
      const panel = within(screen.getByLabelText("Risk analysis"));
      const text = screen.getByLabelText("Risk analysis").textContent!;
      // Rating, trend, confidence and time to TCA.
      expect(panel.getByText("Action")).toBeTruthy();
      expect(panel.getByText("1 in 2,571", { selector: "strong" })).toBeTruthy();
      expect(text).toContain("Rising");
      expect(text).toContain("1 in 5,528 → 1 in 2,571");
      expect(panel.getByText("0.5σ", { selector: "strong" })).toBeTruthy();
      expect(text).toContain("62 m miss / 117 m 1σ · low confidence");
      expect(panel.getByText("15.7 h")).toBeTruthy();
      // Radial separation.
      expect(panel.getByText("Within 1σ")).toBeTruthy();
      expect(text).toContain("|ΔR| 9 m against σR 18 m = 0.5σ");
      // The three methods, with the worst marked and the zone.
      expect(panel.getByText("Red zone")).toBeTruthy();
      const rows = [...screen.getByLabelText("Risk analysis").querySelectorAll(".risk-row")];
      expect(rows.map((row) => row.querySelector(".risk-method")!.firstChild!.textContent)).toEqual(["Foster", "Chan", "Expanded covariance"]);
      expect(rows.filter((row) => row.classList.contains("is-worst")).map((row) => row.textContent)).toEqual([expect.stringContaining("Expanded covariance")]);
      expect(text).toContain("A worst case, not the CDM rating.");
      // Maneuver summary.
      expect(panel.getByText("Study only")).toBeTruthy();
      expect(text).toContain("at TCA−0.8 h (½ orbit)");
      cleanup();
    }
  });

  it("explains why there are no maneuver options for a clear event", () => {
    const store = new Store();
    store.importDocuments([{ name: "cdm_set_6.json", content: readFileSync(join(DATA, "reconstructed", "cdm_set_6.json"), "utf8"), label: "test" }]);
    const clear = store.getSnapshot().events[0];
    render(<EventSummaryCard event={clear} analysis={analyzeEvent(clear, now)} now={now} selected onSelect={() => {}} view="operator" />);
    const panel = screen.getByLabelText("Risk analysis");
    expect(within(panel).getByText("Clear")).toBeTruthy();
    expect(panel.textContent).toContain("Not generated: Pc below the 1 in 10,000 maneuver-study threshold");
  });
});
