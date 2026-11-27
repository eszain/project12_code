"use client";

// Collision chance after a burn, against the size of the burn (asked for by CSA). Pick how early the burn is done;
// the chart shows the probability for each direction, with the three target levels as dashed lines. A study only.

import { useMemo, useState } from "react";
import { formatPercent } from "@/lib/cads/analyze";
import { pcVsBurn, type ManeuverSpace } from "@/lib/cads/maneuver-space";
import type { NormalizedCdm } from "@/lib/cads/parser";

const W = 560;
const H = 260;
const PAD = { l: 108, r: 20, t: 16, b: 52 };
const COLORS = ["var(--cyan)", "#ffc56e", "#c9a6ff", "#6ee7a8"];
const FLOOR_EXP = -9; // probabilities below 0.0000001% are drawn on the bottom line

type Space = Extract<ManeuverSpace, { available: true }>;

export function PcVsBurn({ cdm, space }: { cdm: NormalizedCdm; space: Space }) {
  const leads = space.lines[0].points.map((p) => p.leadTimeH);
  const [lead, setLead] = useState(space.halfOrbitH);
  const selected = leads.includes(lead) ? lead : space.halfOrbitH;

  // 1. Burns up to a bit beyond what the strictest target needs at this lead time, and every direction the table uses.
  const needed = space.lines.map((l) => l.points.find((p) => p.leadTimeH === selected));
  const largest = Math.max(0, ...needed.map((p) => p?.dvMs ?? 0));
  const maxDvMs = Math.ceil(Math.max(largest * 1.5, 0.002) * 1000) / 1000;
  const directions = [...new Set(["+in-track", "-in-track", ...needed.flatMap((p) => (p?.direction ? [p.direction] : []))])];
  const key = directions.join(",");
  const curves = useMemo(() => pcVsBurn(cdm, selected, maxDvMs, key.split(",")), [cdm, selected, maxDvMs, key]);

  // 2. Axes: burn size in cm/s; collision chance on a log scale.
  const targets = space.lines.map((l) => l.targetPc);
  const exp = (pc: number) => Math.max(Math.log10(Math.max(pc, 10 ** FLOOR_EXP)), FLOOR_EXP);
  const values = curves.flatMap((c) => c.points.map((p) => exp(p.pc)));
  const top = Math.ceil(Math.max(...values, ...targets.map(exp)));
  const bottom = Math.floor(Math.min(...values, ...targets.map(exp)));
  const span = Math.max(1, top - bottom);
  const px = (dv: number) => PAD.l + (dv / maxDvMs) * (W - PAD.l - PAD.r);
  const py = (pc: number) => PAD.t + ((top - exp(pc)) / span) * (H - PAD.t - PAD.b);
  const every = Math.max(1, Math.ceil(span / 5));
  const yTicks = Array.from({ length: span + 1 }, (_, i) => bottom + i).filter((e) => (e - bottom) % every === 0);
  const xTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * maxDvMs);
  const rows = [0, 8, 16, 24, 32, 40];
  const lead_ = (h: number) => (h < 1 ? h.toFixed(1) : String(h));

  return (
    <div className="burn-effect" aria-label="Collision chance after a burn" role="group">
      <div className="ops-block-title">Collision chance after a burn</div>
      <div className="burn-leads" role="group" aria-label="Hours before closest approach">
        <span className="ops-row-label">Burn done this early:</span>
        {leads.map((h) => (
          <button key={h} type="button" className="burn-lead" aria-pressed={h === selected} onClick={() => setLead(h)}>
            {lead_(h)} h
          </button>
        ))}
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Collision chance against burn size, ${lead_(selected)} hours before closest approach.`} className="chart">
        {yTicks.map((e) => (
          <g key={e}>
            <line x1={PAD.l} x2={W - PAD.r} y1={py(10 ** e)} y2={py(10 ** e)} className="chart-grid" strokeDasharray="3 3" />
            <text x={PAD.l - 8} y={py(10 ** e) + 4} textAnchor="end" className="chart-label">{formatPercent(10 ** e)}</text>
          </g>
        ))}
        {/* Labels sit under each line at the left, where the curves are still above the targets. */}
        {targets.map((t) => (
          <g key={t}>
            <line x1={PAD.l} x2={W - PAD.r} y1={py(t)} y2={py(t)} className="chart-threshold" strokeDasharray="6 4" />
            <text x={PAD.l + 6} y={py(t) + 13} textAnchor="start" className="chart-threshold-label">target {formatPercent(t)}</text>
          </g>
        ))}
        {xTicks.map((dv) => (
          <text key={dv} x={px(dv)} y={H - 30} textAnchor="middle" className="chart-label">{(dv * 100).toFixed(2)}</text>
        ))}
        {curves.map((c, i) => (
          <polyline key={c.direction} points={c.points.map((p) => `${px(p.dvMs)},${py(p.pc)}`).join(" ")} fill="none" stroke={COLORS[i % COLORS.length]} strokeWidth="2.5" />
        ))}
        <text x={(PAD.l + W - PAD.r) / 2} y={H - 8} textAnchor="middle" className="chart-axis-title">Burn size, Δv (cm/s)</text>
        <g transform={`translate(14 ${(PAD.t + H - PAD.b) / 2}) rotate(-90)`}>
          <text x="0" y="0" textAnchor="middle" className="chart-axis-title">Collision chance</text>
        </g>
      </svg>

      <div className="burn-legend">
        {curves.map((c, i) => (
          <span key={c.direction}><i style={{ background: COLORS[i % COLORS.length] }} />{c.direction}</span>
        ))}
      </div>

      <table className="risk-table" aria-label="Collision chance for each burn">
        <thead>
          <tr><th>Burn (cm/s)</th>{curves.map((c) => <th key={c.direction}>{c.direction}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((i) => (
            <tr key={i}>
              <td>{(curves[0].points[i].dvMs * 100).toFixed(2)}</td>
              {curves.map((c) => (
                <td key={c.direction}>{formatPercent(c.points[i].pc)} <small>({Math.round(c.points[i].missDistanceM)} m)</small></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="ops-row ops-row-label">In brackets: the new miss distance. The first row is no burn. A study only, never a command.</div>
    </div>
  );
}
