export interface OrbitalTerm {
  term: string;
  note: string;
}

export const ORBITAL_TERMS: readonly OrbitalTerm[] = [
  { term: "CDM", note: "Conjunction Data Message: standard report of a predicted close approach." },
  { term: "TCA", note: "Time of Closest Approach: when two tracked objects pass nearest each other." },
  { term: "Pc", note: "Probability of Collision reported in the CDM or computed experimentally." },
] as const;

export interface WorkflowPreviewRow {
  label: string;
  value: string;
  tone?: "default" | "accent" | "warn";
}

export interface WorkflowStage {
  id: string;
  step: string;
  tabLabel: string;
  title: string;
  summary: string;
  mechanism: string;
  panelTitle: string;
  panelTag: string;
  rows: WorkflowPreviewRow[];
  footnote: string;
}

export const WORKFLOW_STAGES: readonly WorkflowStage[] = [
  {
    id: "ingest",
    step: "01",
    tabLabel: "Ingest & Correlate",
    title: "Group raw CDMs into distinct encounters",
    summary:
      "Operators normally open one spreadsheet tab per Conjunction Data Message. CADS parses Space-Track JSON and CCSDS KVN files in your browser and groups messages by object pair and a 60-second TCA window.",
    mechanism:
      "Grouping is order-independent across all 720 arrival permutations and keeps separate passes distinct even for the same two objects.",
    panelTitle: "Encounter grouping · SCISAT 1 (27858)",
    panelTag: "60 s TCA window",
    rows: [
      { label: "Input formats", value: "Space-Track JSON · CCSDS KVN" },
      { label: "SCISAT 1 sample", value: "6 CDMs -> 2 passes (90 min apart)", tone: "accent" },
      { label: "Pair normalization", value: "SAT1 / SAT2 order-independent" },
      { label: "Source Pc field", value: "Preserved verbatim as reported" },
    ],
    footnote: "Original raw CDM text stays accessible via View original CDM.",
  },
  {
    id: "revisions",
    step: "02",
    tabLabel: "Review Revisions",
    title: "Track how probability and miss distance move",
    summary:
      "Revisions sort by creation date so the console shows whether a close approach is tightening or clearing over time. Operator view surfaces three numbers and a call summary; Specialist view exposes RTN vectors and full history.",
    mechanism:
      "Each newly loaded message diffs Pc, miss distance, and TCA against the prior revision without altering source records.",
    panelTitle: "Revision history · Event #1",
    panelTag: "Operator / Specialist",
    rows: [
      { label: "Operator view", value: "TCA · Miss distance · Source Pc" },
      { label: "Specialist view", value: "Radial / In-track / Cross-track split" },
      { label: "Probability display", value: "Percentages only (< 0.0000001% floor)", tone: "accent" },
      { label: "Archive state", value: "Auto-archives past TCA, manual override" },
    ],
    footnote: "Missing Pc values stay distinct from an explicit zero probability.",
  },
  {
    id: "risk-3d",
    step: "03",
    tabLabel: "Risk & 3D Pass",
    title: "Inspect risk checks beside the 2D and 3D pass",
    summary:
      "Risk Analysis pairs three experimental 2D Pc methods (Foster, Chan, and a 0.5x–3x expanded-covariance worst case) with a radial-separation check, a burn trade study, a 2D pass player, and a CesiumJS 3D orbital replay.",
    mechanism:
      "The 3D view propagates each CDM state vector ±10 s around closest approach, while the 2D player and charts trace hours before TCA.",
    panelTitle: "Risk & pass replay · v0.5",
    panelTag: "Experimental study",
    rows: [
      { label: "2D Pc methods", value: "Foster · Chan · 0.5x–3x covariance" },
      { label: "3D orbital replay", value: "CesiumJS two-body propagation (±10 s)", tone: "accent" },
      { label: "Maneuver study", value: "Smallest burn vs lead time (close events)" },
      { label: "Severity rating", value: "Always driven by source CDM Pc", tone: "warn" },
    ],
    footnote: "Experimental Pc methods await validation against NASA CARA test cases.",
  },
  {
    id: "alerts",
    step: "04",
    tabLabel: "Alerts & Boundary",
    title: "Flag threshold breaches locally with full auditability",
    summary:
      "Alert rules flag events against the 1e-4 CSA action limit and 1e-7 watch assumption, filter visibility per operator subscription, record acknowledgements in an outbox, and persist state locally in IndexedDB.",
    mechanism:
      "In-app, mock webhook, and mock email channels stay in the browser tab; Reset clears all stored events and rules.",
    panelTitle: "Alert outbox & browser store",
    panelTag: "IndexedDB · local",
    rows: [
      { label: "Action / Watch limits", value: "Pc >= 0.01% (1e-4) · Watch 1e-7", tone: "warn" },
      { label: "Demo subscriptions", value: "Admin · CSA (27858) · Test (99901)" },
      { label: "Delivery & persistence", value: "IndexedDB outbox + JSONL export", tone: "accent" },
      { label: "Spacecraft control", value: "None — decision support only" },
    ],
    footnote: "Nothing is transmitted outside your browser session in the web app.",
  },
] as const;

export interface DatasetFact {
  name: string;
  count: string;
  detail: string;
}

export const BUNDLED_DATASETS: readonly DatasetFact[] = [
  {
    name: "Bundled sample CDMs",
    count: "9 messages · 3 events",
    detail:
      "Six reconstructed SCISAT 1 CDMs forming two passes 90 minutes apart, plus three synthetic CADS TEST messages loaded oldest first.",
  },
  {
    name: "ESA Kelvins challenge slice",
    count: "475 messages · 30 events",
    detail:
      "Real conjunction stream split into 18 action-level events (Pc >= 0.01%), 6 watch, 4 low, and 2 near-zero, re-dated into the coming week on load.",
  },
  {
    name: "Python reference backend",
    count: "FastAPI · SQLite / PostgreSQL",
    detail:
      "Companion server in cads/ sharing the correlation, alert, and analysis model, including a Space-Track adapter for future live feeds.",
  },
] as const;

export const SYSTEM_BOUNDARIES: readonly string[] = [
  "Decision support only: CADS reads and explains conjunction data; it never generates or sends spacecraft commands.",
  "Source-first severity: alert bands always follow the source Pc in the CDM rather than unvalidated recalculations.",
  "Experimental math labelled: Foster, Chan, 0.5x–3x covariance checks, and burn studies are marked experimental pending NASA CARA validation.",
  "Browser-local state: v0.5 uses IndexedDB and three mock operator profiles; real login and PostgreSQL persistence belong to R2.",
] as const;

export interface ReleaseMilestone {
  id: string;
  name: string;
  when: string;
  status: "Done" | "Active" | "Planned" | "Target";
}

export const CAPSTONE_RELEASES: readonly ReleaseMilestone[] = [
  { id: "R0", name: "Discovery and design", when: "Fall 2026", status: "Done" },
  { id: "R1", name: "Fall MVP (v0.5)", when: "Nov–Dec 2026", status: "Active" },
  { id: "R2", name: "NASA CARA checks & auth", when: "Jan–Feb 2027", status: "Planned" },
  { id: "R3", name: "Integrated beta", when: "Mar–Apr 2027", status: "Planned" },
  { id: "R4", name: "Final CSA handover", when: "By Apr 29, 2027", status: "Target" },
] as const;

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
}

export const PROJECT_FAQS: readonly FaqEntry[] = [
  {
    id: "spreadsheets",
    question: "Why build CADS instead of reviewing CDM spreadsheets?",
    answer:
      "Operators receive conjunction updates as multi-tab Excel files where each tab is one CDM. CADS correlates updates automatically into a single encounter timeline so teams can inspect how Pc and miss distance move without losing any raw CDM field.",
  },
  {
    id: "source-pc",
    question: "Does CADS replace the source collision probability from the CDM?",
    answer:
      "No. Severity always uses the source Pc reported in the CDM (action at 1e-4, watch at 1e-7). Experimental Foster, Chan, and 0.5x–3x covariance recalculations are displayed separately until validated against NASA CARA reference cases.",
  },
  {
    id: "privacy",
    question: "Is any conjunction data uploaded to a server in the web app?",
    answer:
      "No. Parsing, encounter grouping, risk calculations, 2D/3D replay, and alert outbox logs all run inside your browser tab and persist to local IndexedDB. Use Reset in the console at any time to wipe local session state.",
  },
  {
    id: "roadmap",
    question: "What comes next between v0.5 and Capstone Day?",
    answer:
      "Release R2 validates CADS 2D Pc outputs against NASA CARA SDK test cases and adds authenticated accounts, organizations, and API protection on the Python/PostgreSQL backend ahead of R3 beta and R4 handover by April 29, 2027.",
  },
] as const;
