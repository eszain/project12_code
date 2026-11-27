"use client";

// The risk analysis as a visual panel (asked for by CSA): colour-coded tiles for the rating, trend, confidence and
// time to TCA, the radial separation, the three Pc methods as bars, and the maneuver summary. The numbers come from
// riskData() in risk-checks.ts. Advisory: severity comes only from the CDM's Pc.

import { PC_FLOOR, formatOdds } from "@/lib/cads/analyze";
import { burnText, fmtM, fmtRatio, riskData, type RiskData } from "@/lib/cads/risk-checks";
import { CONFIG, type CdmEvent } from "@/lib/cads/store";
import "./risk-panel.css";

// Probability bars use a log scale from 1 in 1,000,000,000 (1e-9) to 1 in 1.
const LOW_EXP = -9;
const HIGH_EXP = 0;
const along = (pc: number) => Math.min(100, Math.max(0, (100 * (Math.log10(Math.max(pc, 10 ** LOW_EXP)) - LOW_EXP)) / (HIGH_EXP - LOW_EXP)));

/** A bar on the probability scale, with marks at the watch and action limits. */
function PcBar({ pc, tone }: { pc: number; tone: string }) {
  return (
    <span className="risk-bar" aria-hidden="true">
      <span className={`risk-fill tone-${tone}`} style={{ width: `${along(pc)}%` }} />
      <span className="risk-mark is-watch" style={{ left: `${along(CONFIG.pcWatch)}%` }} />
      <span className="risk-mark is-action" style={{ left: `${along(CONFIG.pcAction)}%` }} />
    </span>
  );
}

const SEVERITY_TONE = { ACTION: "red", WATCH: "yellow", LOW: "green", ZERO: "green", UNKNOWN: "grey" } as const;
const SEVERITY_LABEL = { ACTION: "Action", WATCH: "Watch", LOW: "Low", ZERO: "Clear", UNKNOWN: "Unrated" } as const;
const ZONE_LABEL = { red: "Red zone", yellow: "Yellow zone", green: "Green zone" } as const;
const CONFIDENCE_TONE = { high: "green", moderate: "yellow", low: "red" } as const;

function Trend({ d }: { d: RiskData }) {
  const word = d.change === "higher" ? "Rising" : d.change === "lower" ? "Falling" : d.change === "same" ? "Unchanged" : d.change === null ? "Single CDM" : "Unavailable";
  const arrow = d.change === "higher" ? "▲" : d.change === "lower" ? "▼" : d.change === "same" ? "■" : "–";
  const tone = d.change === "higher" ? "red" : d.change === "lower" ? "green" : "grey";
  return (
    <div className={`risk-tile edge-${tone}`}>
      <span className="risk-label">Pc trend</span>
      <strong className={`risk-big text-${tone}`}><span aria-hidden="true">{arrow}</span> {word}</strong>
      <span className="risk-note">
        {d.previousPc === null || d.change === null ? "No earlier value to compare" : <><span className="risk-nowrap">{formatOdds(d.previousPc)}</span> → <span className="risk-nowrap">{formatOdds(d.pc)}</span></>}
      </span>
      {d.history.length > 1 && (
        <span className="risk-history" aria-hidden="true">
          {d.history.map((pc, i) => <span key={i} style={{ height: `${pc === null ? 0 : Math.max(8, along(pc))}%` }} />)}
        </span>
      )}
    </div>
  );
}

export function RiskAnalysisPanel({ event, now }: { event: CdmEvent; now: number }) {
  const d = riskData(event, now);
  const tone = SEVERITY_TONE[d.severity];
  const m = d.miss;
  const e = d.expanded;
  const { space, half, cheapest } = d.maneuver;
  const h = d.hoursToTca;

  return (
    <div className="risk-panel" aria-label="Risk analysis" role="group">
      <div className="risk-head">
        <span className="ops-block-title">Risk analysis</span>
        <span className={`risk-chip tone-${tone}`}>{SEVERITY_LABEL[d.severity]}</span>
      </div>

      <div className="risk-grid">
        {/* 1. Collision chance against the limits */}
        <div className={`risk-tile edge-${tone}`}>
          <span className="risk-label">Collision chance (CDM)</span>
          <strong className={`risk-big text-${tone}${d.pc !== null && d.pc < PC_FLOOR ? " is-long" : ""}`}>{d.pc === null ? "No Pc" : formatOdds(d.pc)}</strong>
          {d.pc !== null && <PcBar pc={d.pc} tone={tone} />}
          <span className="risk-note"><span className="risk-nowrap">Watch {formatOdds(CONFIG.pcWatch)}</span> · <span className="risk-nowrap">Action {formatOdds(CONFIG.pcAction)}</span></span>
        </div>

        {/* 2. Trend */}
        <Trend d={d} />

        {/* 3. Miss distance in sigmas */}
        <div className={`risk-tile edge-${m.available ? CONFIDENCE_TONE[m.confidence] : "grey"}`}>
          <span className="risk-label">Miss vs uncertainty</span>
          {m.available ? (
            <>
              <strong className={`risk-big text-${CONFIDENCE_TONE[m.confidence]}`}>{fmtRatio(m.ratio)}σ</strong>
              <span className="risk-bar" aria-hidden="true">
                <span className={`risk-fill tone-${CONFIDENCE_TONE[m.confidence]}`} style={{ width: `${Math.min(100, (m.ratio / 4) * 100)}%` }} />
                <span className="risk-mark" style={{ left: "25%" }} />
                <span className="risk-mark" style={{ left: "75%" }} />
              </span>
              <span className="risk-note">{fmtM(m.missPlaneM)} miss / {fmtM(m.sigmaAlongMissM)} 1σ · {m.confidence} confidence</span>
            </>
          ) : <span className="risk-note">{m.reason}</span>}
        </div>

        {/* 4. Time to TCA */}
        <div className="risk-tile edge-cyan">
          <span className="risk-label">Time to TCA</span>
          <strong className="risk-big">{Math.abs(h).toFixed(1)} h</strong>
          <span className="risk-note">{h >= 0 ? "until closest approach" : "since closest approach (passed)"}</span>
        </div>
      </div>

      {/* 5. Radial separation */}
      <div className="risk-card">
        <div className="risk-head">
          <span className="risk-label">Radial separation</span>
          {d.radial && <span className={`risk-chip tone-${d.radial.ratio < 1 ? "yellow" : "grey"}`}>{d.radial.ratio < 1 ? "Within 1σ" : "Outside 1σ"}</span>}
        </div>
        {d.radial
          ? <span className="risk-note"><b>|ΔR| {fmtM(d.radial.gapM)}</b> against σR {fmtM(d.radial.sigmaM)} = <b>{fmtRatio(d.radial.ratio)}σ</b>{d.radial.ratio < 1 ? " · could be at the same altitude" : ""}</span>
          : <span className="risk-note">No relative position or covariance</span>}
      </div>

      {/* 6. Expanded Pc: three methods side by side */}
      <div className="risk-card">
        <div className="risk-head">
          <span className="risk-label">Expanded Pc · three methods</span>
          {e.available && <span className={`risk-chip tone-${e.zone}`}>{ZONE_LABEL[e.zone]}</span>}
        </div>
        {e.available ? (
          <>
            <div className="risk-methods">
              {e.methods.map((method) => (
                <div key={method.name} className={method === e.worst ? "risk-row is-worst" : "risk-row"}>
                  <span className="risk-method">{method.name}{method.note ? <small>{method.note}</small> : null}</span>
                  <PcBar pc={method.pc} tone={method === e.worst ? e.zone : "grey"} />
                  <span className="risk-value">{formatOdds(method.pc)}{method === e.worst && <em>worst</em>}</span>
                </div>
              ))}
            </div>
            <span className="risk-note">Dashed marks: watch and action limits (log scale). A worst case, not the CDM rating.</span>
          </>
        ) : <span className="risk-note">Unavailable: {e.reason}</span>}
      </div>

      {/* 7. Maneuver summary */}
      <div className="risk-card">
        <div className="risk-head">
          <span className="risk-label">Maneuver options</span>
          <span className="risk-chip tone-grey">Study only</span>
        </div>
        {space.available && half ? (
          <>
            <div className="risk-burns">
              <div><strong>{burnText(half)}</strong><span>at TCA−{half.leadTimeH.toFixed(1)} h (½ orbit)</span></div>
              {cheapest && cheapest !== half && <div><strong>{burnText(cheapest)}</strong><span>at TCA−{cheapest.leadTimeH} h</span></div>}
            </div>
            <span className="risk-note">Δv to reach {formatOdds(space.lines[0].targetPc)}. Graphs: Specialist tab.</span>
          </>
        ) : <span className="risk-note">{space.available ? "" : space.reason}</span>}
      </div>
    </div>
  );
}
