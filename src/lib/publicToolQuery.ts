// Query-string helpers for the public tools added on 2026-12-27. Inputs live only in the address.
import type { ToolQuerySpec } from "./toolQuery";
import type { Unit } from "./types";
import { LB, weightIn } from "./unitMath";

export const toKg = (v: number, unit: Unit): number => (unit === "kg" ? v : v * LB);
export const fromKg = (kg: number, unit: Unit): number => (unit === "kg" ? kg : kg / LB);
export const otherUnit = (u: Unit): Unit => (u === "kg" ? "lb" : "kg");
export const convertWeight = (v: number, from: Unit, to: Unit): number => (from === to ? v : fromKg(toKg(v, from), to));

/** A typed number within limits, or null when the box is empty or out of range. */
export function validNum(s: string, min: number, max: number, integer = false): number | null {
  if (s.trim() === "") return null;
  const n = Number(s);
  if (!Number.isFinite(n) || n < min || n > max) return null;
  if (integer && !Number.isInteger(n)) return null;
  return n;
}

export const fmt = (n: number): string => String(Math.round(n * 100) / 100);
export const showWeight = (kg: number, unit: Unit): string => `${fmt(weightIn(kg, unit))} ${unit}`;

export function convertedInput(s: string, from: Unit, to: Unit): string {
  if (from === to || s.trim() === "" || !Number.isFinite(Number(s))) return s;
  return fmt(convertWeight(Number(s), from, to));
}

type Field<V extends string> = { key: string; options?: readonly V[] };

/**
 * A query spec for a tool whose state is all strings. Weight fields are converted when a link names the other
 * unit without giving that field. Empty boxes are kept empty so clearing one doesn't restore the default.
 */
export function stringToolQuery<T extends Record<string, string>>(
  defaults: T,
  keys: Record<keyof T, string>,
  options: Partial<Record<keyof T, readonly string[]>> = {},
  weights: readonly (keyof T)[] = [],
): ToolQuerySpec<T> {
  const fields = (Object.keys(defaults) as (keyof T)[]).map(
    (k) => [k, { key: keys[k], options: options[k] as readonly string[] | undefined } satisfies Field<string>] as const,
  );
  return {
    defaults,
    parse(p) {
      const out = { ...defaults } as Record<keyof T, string>;
      for (const [k, f] of fields) {
        const v = p.get(f.key);
        if (v === null) continue;
        if (f.options && !f.options.includes(v)) continue;
        out[k] = v.slice(0, 20);
      }
      if ("unit" in defaults && out.unit !== defaults.unit) {
        for (const k of weights) {
          if (!p.has(keys[k])) out[k] = convertedInput(defaults[k]!, defaults.unit as Unit, out.unit as Unit);
        }
      }
      return out as T;
    },
    serialize(s, out) {
      for (const [k, f] of fields) {
        let base = defaults[k] as string;
        if ("unit" in defaults && s.unit !== defaults.unit && weights.includes(k)) {
          base = convertedInput(base, defaults.unit as Unit, s.unit as Unit);
        }
        if (s[k] !== base) out.set(f.key, s[k] as string);
      }
    },
  };
}
