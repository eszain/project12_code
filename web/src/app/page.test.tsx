// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import Home from "./page";

// next/font is a build-time feature; in tests the font just returns an empty CSS variable name.
vi.mock("next/font/google", () => ({ Outfit: () => ({ variable: "" }) }));
// The 3D Earth needs WebGL, which jsdom does not have; the scene itself is checked in a real browser.
vi.mock("@/components/scene/earth-visual", () => ({ EarthVisual: () => <div data-testid="earth" /> }));

beforeAll(() => {
  class IO { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } }
  vi.stubGlobal("IntersectionObserver", IO);
  vi.stubGlobal("ResizeObserver", IO);
  const mq = (query: string) => ({ matches: false, media: query, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false });
  vi.stubGlobal("matchMedia", mq);
  window.matchMedia = mq as never;
  window.scrollTo = vi.fn() as never;
});
afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

it("landing page shows the headline, the 3D scene slot, capabilities, and links to the dashboard and other pages", () => {
  render(<Home />);
  expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("Collision Risk");
  expect(screen.getByLabelText("Version 0.5").textContent).toBe("v0.5");
  const globeStage = screen.getByTestId("earth").parentElement!;
  expect(globeStage.getAttribute("data-globe-grayscale")).toBe("true");
  expect(globeStage.style.filter).toContain("grayscale(1)");
  const operatorLinks = screen.getAllByRole("link", { name: /Operator Site/ });
  expect(operatorLinks.length).toBe(3);
  for (const link of operatorLinks) {
    expect(link.getAttribute("href")).toBe("/dashboard");
  }
  expect(screen.queryByRole("link", { name: /Open Dashboard|Operator Console/ })).toBeNull();
  for (const title of ["Event Monitoring", "CDM Review", "Risk Analysis", "Operator Insight"]) {
    expect(screen.getByRole("heading", { name: title })).toBeTruthy();
  }
  const nav = within(screen.getByRole("navigation", { name: "Primary navigation" }));
  expect(nav.queryByRole("link", { name: /Site Visit/i })).toBeNull();
  for (const [label, href] of [
    ["Overview", "#top"],
    ["Events", "#capabilities"],
    ["Analysis", "#workflow"],
    ["Alerts", "#alerts"],
    ["Vision", "#vision"],
    ["About", "#about"],
  ]) {
    const anchor = nav.getByRole("link", { name: label }).getAttribute("href");
    expect(anchor).toBe(href);
    expect(document.querySelector(anchor!), `missing section for ${label}: ${anchor}`).not.toBeNull();
  }
});

it("clicking Alerts in the navbar activates the Alerts & Boundary workflow tab", async () => {
  const user = userEvent.setup();
  render(<Home />);
  const nav = within(screen.getByRole("navigation", { name: "Primary navigation" }));
  await user.click(nav.getByRole("link", { name: "Alerts" }));
  const workflow = within(screen.getByRole("region", { name: /How a CDM becomes an operator call/ }));
  expect(workflow.getByRole("heading", { name: /Flag threshold breaches/ })).toBeTruthy();
});

it("renders the orbital capabilities carousel with interactive rotation and pause controls", async () => {
  const user = userEvent.setup();
  render(<Home />);
  const section = within(screen.getByRole("region", { name: "Core capabilities" }));
  expect(section.getByRole("heading", { name: /Every capability, live\./ })).toBeTruthy();

  const pauseBtn = section.getByRole("button", { name: /Pause orbital carousel/i });
  await user.click(pauseBtn);
  expect(section.getByRole("button", { name: /Resume orbital carousel/i })).toBeTruthy();

  const nextBtn = section.getByRole("button", { name: /Next capability/i });
  await user.click(nextBtn);
  expect(section.getByRole("button", { name: /Previous capability/i })).toBeTruthy();
});

it("explains the four-stage CDM workflow and switches live previews across tabs", async () => {
  const user = userEvent.setup();
  render(<Home />);
  const section = within(screen.getByRole("region", { name: /How a CDM becomes an operator call/ }));
  expect(section.getByText(/60-second TCA window/)).toBeTruthy();

  await user.click(section.getByRole("tab", { name: /Risk & 3D Pass/ }));
  expect(section.getByRole("heading", { name: /Inspect risk checks/ })).toBeTruthy();
  expect(section.getByText(/Foster · Chan · 0.5x–3x covariance/)).toBeTruthy();
  expect(section.getByText(/CesiumJS two-body propagation/)).toBeTruthy();

  await user.click(section.getByRole("tab", { name: /Alerts & Boundary/ }));
  expect(section.getByRole("heading", { name: /Flag threshold breaches/ })).toBeTruthy();
  expect(section.getByText(/IndexedDB outbox \+ JSONL export/)).toBeTruthy();
});

it("explains the CSA project datasets, operational boundaries, and links to vision and site-visit evidence", () => {
  render(<Home />);
  const section = within(screen.getByRole("region", { name: /Built for CSA review/ }));
  expect(section.getByText(/475 messages · 30 events/)).toBeTruthy();
  expect(section.getByText(/9 messages · 3 events/)).toBeTruthy();
  expect(section.getByText(/never generates or sends spacecraft commands/)).toBeTruthy();
  expect(section.getByRole("link", { name: /View full roadmap/ }).getAttribute("href")).toBe("/vision");
  expect(section.getByRole("link", { name: /Read site-visit evidence/ }).getAttribute("href")).toBe("/site-visit");
});

it("shows the release timeline, expands project FAQ items, and includes a closing dashboard link", async () => {
  const user = userEvent.setup();
  render(<Home />);
  const section = within(screen.getByRole("region", { name: /Project questions and roadmap/ }));

  for (const id of ["R0", "R1", "R2", "R3", "R4"]) {
    expect(section.getByText(id)).toBeTruthy();
  }

  const trigger = section.getByRole("button", { name: /Does CADS replace the source collision probability/ });
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  await user.click(trigger);
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  expect(section.getByText(/validated against NASA CARA reference cases/i)).toBeTruthy();

  const closeCta = section.getByRole("link", { name: /Operator Site/ });
  expect(closeCta.getAttribute("href")).toBe("/dashboard");
});
