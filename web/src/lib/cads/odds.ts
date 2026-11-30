// How a collision probability is written everywhere in CADS: as "1 in N".

/** A probability below this reads "< 1 in 1,000,000,000". It also stands in for a CDM value of exactly 0. */
export const PC_FLOOR = 1e-9;

// A CDM Pc of exactly 0 means the source rounded a very small chance down, not that a collision is impossible:
// the positions are uncertain, so the true chance is never zero (CSA, Nov 6).
export const ZERO_PC_TEXT = "less than 1 in 1,000,000,000";

/**
 * A collision probability as "1 in N": "1 in 2,571", "1 in 991,000", "1 in 10,000,000". Below 10,000 the exact whole
 * number is shown; above it, three significant digits. It is never zero: anything below 1 in a billion (including a
 * CDM Pc of exactly 0) reads "< 1 in 1,000,000,000".
 */
export function formatOdds(pc: number | null | undefined): string {
  if (pc === null || pc === undefined || Number.isNaN(pc)) return "not provided";
  if (pc < PC_FLOOR) return "< 1 in 1,000,000,000";
  const n = 1 / Math.min(pc, 1);
  const shown = n < 10 ? Math.round(n * 10) / 10 : n < 10_000 ? Math.round(n) : Number(n.toPrecision(3));
  return `1 in ${shown.toLocaleString("en-US")}`;
}
