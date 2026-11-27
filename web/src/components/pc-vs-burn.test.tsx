// @vitest-environment jsdom
// Collision chance against burn size: the calculation and its graph.
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { maneuverOptionSpace, pcVsBurn } from "@/lib/cads/maneuver-space";
import { parseDocument, type NormalizedCdm } from "@/lib/cads/parser";
import { PcVsBurn } from "./pc-vs-burn";

// Working out maneuver options takes seconds, longer on a busy machine.
vi.setConfig({ testTimeout: 30_000 });

const FIXTURES = join(__dirname, "../../public/fixtures");
const load = (path: string): NormalizedCdm => parseDocument(readFileSync(join(FIXTURES, path), "utf8"), path)[0].cdm!;
const cdm = load("synthetic/synthetic_high_risk_3.json");
const space = maneuverOptionSpace(cdm);
if (!space.available) throw new Error(space.reason);

afterEach(cleanup);

describe("collision chance after a burn", () => {
  it("starts at the CDM's own chance with no burn", () => {
    const [plus, minus] = pcVsBurn(cdm, space.halfOrbitH, 0.02);
    for (const curve of [plus, minus]) {
      expect(curve.points[0].dvMs).toBe(0);
      expect(curve.points[0].pc / space.baselinePc).toBeCloseTo(1, 6);
      expect(curve.points).toHaveLength(41);
    }
  });

  it("reaches the target at the burn size the option table gives", () => {
    for (const line of space.lines) {
      const point = line.points.find((p) => p.leadTimeH === space.halfOrbitH)!;
      const [curve] = pcVsBurn(cdm, space.halfOrbitH, point.dvMs!, [point.direction!], 1);
      // Same burn, same model: the chance is at the target (the option space solves for it).
      expect(curve.points[1].pc / line.targetPc).toBeGreaterThan(0.9);
      expect(curve.points[1].pc / line.targetPc).toBeLessThan(1.1);
    }
  });

  it("draws one line per direction, the targets and a table, and follows the chosen lead time", () => {
    const { container } = render(<PcVsBurn cdm={cdm} space={space} />);
    const group = within(screen.getByRole("group", { name: "Collision chance after a burn" }));
    expect(container.querySelectorAll("polyline")).toHaveLength(2);
    expect(group.getByText("target 1 in 10,000")).toBeTruthy();
    expect(group.getByText("Burn size, Δv (cm/s)")).toBeTruthy();
    const table = group.getByLabelText("Collision chance for each burn");
    expect(table.querySelectorAll("tbody tr")).toHaveLength(6);
    expect(table.textContent).toContain("1 in 2,571 (62 m)"); // no burn: the CDM's chance and miss

    const before = table.textContent;
    const button = group.getByRole("button", { name: "48 h" });
    fireEvent.click(button);
    expect(button.getAttribute("aria-pressed")).toBe("true");
    expect(group.getByLabelText("Collision chance for each burn").textContent).not.toBe(before);
  });
});
