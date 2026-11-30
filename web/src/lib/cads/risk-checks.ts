// Risk analysis checks, shown after "Run risk analysis" (issue #9: the numbers behind the specialist view).
//
// Seven checks on the latest CDM of an event:
//   1. Pc level           Pc from the CDM against the action level and the watch level, written "1 in N"
//   2. Pc trend           this CDM's Pc compared with the previous CDM's Pc
//   3. Miss / σ           miss distance / combined position 1σ along the miss direction
//   4. Time to TCA        TCA - now
//   5. Radial separation  altitude difference / combined altitude uncertainty
//   6. Expanded Pc        worst case of three Pc methods (pc-methods.ts) and its green / yellow / red zone
//   7. Maneuver options   smallest burn to reach the action level, only for events at the action level (maneuver-space.ts)
// The severity itself still comes only from the CDM's Pc; these checks add context for the operator.

import { formatOdds, missComponentsM } from "./analyze";
import { missVsUncertainty } from "./details";
import { maneuverOptionSpace, type OptionPoint } from "./maneuver-space";
import { expandedPc } from "./pc-methods";
import { positionSigmasM } from "./quality";
import { CONFIG, latestRevision, severityOf, type CdmEvent } from "./store";
import { hoursBetween } from "./time";
import { pcChange } from "./trend";

export interface RiskCheck {
  name: string;
  result: string;
}

export const fmtM = (m: number) => (m >= 10000 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m).toLocaleString("en-US")} m`);
export const fmtRatio = (r: number) => (r >= 10 ? r.toFixed(0) : r.toFixed(1));
/** Pc as "1 in N". It is never zero: a very small or zero Pc reads "< 1 in 1,000,000,000". */
const odds = (pc: number | null) => formatOdds(pc);
/** A burn as text: size and direction, or why there is none. */
export const burnText = (p: OptionPoint) => (p.dvMs === null ? "not reachable (> 1 m/s)" : p.dvMs === 0 ? "no burn needed" : `${(p.dvMs * 100).toFixed(2)} cm/s ${p.direction}`);

/** The numbers behind the checks, for the visual panel. riskChecks() writes the same numbers out as text. */
export function riskData(event: CdmEvent, nowMs: number) {
  const cdm = latestRevision(event).cdm;
  const previous = event.revisions.length > 1 ? event.revisions[event.revisions.length - 2].cdm : null;
  const split = missComponentsM(cdm);
  const sig1 = positionSigmasM(cdm.sat1);
  const sig2 = positionSigmasM(cdm.sat2);
  const sigmaM = sig1 && sig2 ? Math.hypot(sig1[0], sig2[0]) : null;

  // Only what the summary needs: the action-level line at half an orbit and 48 h. The full chart (three targets, eight
  // lead times) takes seconds and is worked out only when the chart is shown. This runs while an event card renders.
  const space = maneuverOptionSpace(cdm, { targets: [CONFIG.pcAction], leadHours: [48] });
  let half: OptionPoint | null = null;
  let cheapest: OptionPoint | null = null;
  if (space.available) {
    const points = space.lines[0].points;
    half = points.find((p) => p.leadTimeH === space.halfOrbitH)!;
    const reachable = points.filter((p) => p.dvMs !== null);
    cheapest = reachable.length ? reachable.reduce((a, b) => (b.dvMs! < a.dvMs! ? b : a)) : null;
  }

  return {
    pc: cdm.pc,
    severity: severityOf(cdm.pc),
    previousPc: previous ? previous.pc : null,
    change: previous ? pcChange(previous.pc, cdm.pc) : null,
    history: event.revisions.map((r) => r.cdm.pc),
    miss: missVsUncertainty(cdm),
    hoursToTca: hoursBetween(nowMs, cdm.tca),
    radial: split && sigmaM !== null ? { gapM: split.radial, sigmaM, ratio: split.radial / sigmaM } : null,
    expanded: expandedPc(cdm),
    maneuver: { space, half, cheapest },
  };
}

export type RiskData = ReturnType<typeof riskData>;

export function riskChecks(event: CdmEvent, nowMs: number): RiskCheck[] {
  const d = riskData(event, nowMs);

  // 1. Pc level against the action and watch limits.
  const level =
    d.severity === "UNKNOWN" ? "No Pc in CDM: unrated"
    : d.severity === "ZERO" ? `${odds(d.pc)}: CLEAR`
    : d.severity === "ACTION" ? `${odds(d.pc)}, at or above action limit ${odds(CONFIG.pcAction)}: ACTION`
    : d.severity === "WATCH" ? `${odds(d.pc)}, between watch ${odds(CONFIG.pcWatch)} and action ${odds(CONFIG.pcAction)}: WATCH`
    : `${odds(d.pc)}, below watch limit ${odds(CONFIG.pcWatch)}: LOW`;

  // 2. Pc trend: previous CDM to latest CDM.
  const step = `${odds(d.previousPc)} → ${odds(d.pc)}`;
  const trend =
    d.change === null ? "Single CDM: no trend yet"
    : d.change === "higher" ? `Rising: ${step}`
    : d.change === "lower" ? `Falling: ${step}`
    : d.change === "same" ? `Unchanged: ${odds(d.pc)}`
    : "Unavailable: a CDM has no Pc";

  // 3. Miss distance in units of the combined 1-sigma along the miss direction.
  const m = d.miss;
  const missSigma = m.available
    ? `${fmtM(m.missPlaneM)} miss / ${fmtM(m.sigmaAlongMissM)} 1σ = ${fmtRatio(m.ratio)}σ (${m.confidence} confidence)`
    : `Unavailable: ${m.reason}`;

  // 4. Time to TCA.
  const h = d.hoursToTca;
  const time = h >= 0 ? `${h.toFixed(1)} h` : `TCA passed ${(-h).toFixed(1)} h ago`;

  // 5. Radial separation against the combined radial sigma. A small radial gap means the objects cross at nearly the
  //    same altitude, which CSA treats as more concerning (Nov 13).
  const r = d.radial;
  const radial = r
    ? `|ΔR| ${fmtM(r.gapM)}, σR ${fmtM(r.sigmaM)} = ${fmtRatio(r.ratio)}σ (${r.ratio < 1 ? "within" : "outside"} 1σ)`
    : "Unavailable: no relative position or covariance";

  // 6. Expanded Pc: worst case of three methods, and its zone. Advisory only: severity still comes from the CDM's Pc.
  const e = d.expanded;
  let expanded = e.available ? "" : `Unavailable: ${e.reason}`;
  if (e.available) {
    const [foster, chan] = e.methods;
    expanded = `${e.zone.toUpperCase()}: worst case ${odds(e.worst.pc)} (${e.worst.note ?? e.worst.name}); Foster ${odds(foster.pc)}, Chan ${odds(chan.pc)}` +
      (e.zone === "green" ? "" : "; a worst case, not the CDM rating");
  }

  // 7. Maneuver options: generated only for events at or above the action level (maneuver-space.ts). A study only.
  const { space, half, cheapest } = d.maneuver;
  let maneuver = space.available ? "" : space.reason;
  if (space.available && half) {
    maneuver = `Study only. Δv to reach ${odds(space.lines[0].targetPc)}: ${burnText(half)} at TCA−${half.leadTimeH.toFixed(1)} h (½ orbit)` +
      (cheapest && cheapest !== half ? `; ${burnText(cheapest)} at TCA−${cheapest.leadTimeH} h` : "");
  }

  return [
    { name: "Pc level", result: level },
    { name: "Pc trend", result: trend },
    { name: "Miss / σ", result: missSigma },
    { name: "Time to TCA", result: time },
    { name: "Radial separation", result: radial },
    { name: "Expanded Pc", result: expanded },
    { name: "Maneuver options", result: maneuver },
  ];
}
