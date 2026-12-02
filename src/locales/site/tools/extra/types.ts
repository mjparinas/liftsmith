import type { LocalTools } from "../types";

/** The seven batch-3 tools that joined the translated set on 2026-12-02. */
export type ExtraTools = Pick<
  LocalTools,
  | "rpe-chart"
  | "strength-standards"
  | "body-fat-calculator"
  | "ffmi-calculator"
  | "heart-rate-zone-calculator"
  | "interval-timer"
  | "training-max-calculator"
>;
